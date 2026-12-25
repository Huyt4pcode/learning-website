import { and, eq, inArray, isNull } from 'drizzle-orm';
import { db, type DB } from '../db/client.js';
import { attemptAnswers, attempts, chapters, exams, questions, type AnswerResponse } from '../db/schema.js';
import { grade, MAX_POINTS } from './grading.js';
import { notFound } from './http.js';

/** Thời gian ân hạn cho độ trễ mạng khi nộp bài thi. */
export const GRACE_MS = 30_000;

type Tx = Parameters<Parameters<DB['transaction']>[0]>[0];
export type AttemptRow = typeof attempts.$inferSelect;

export const deadlineOf = (a: AttemptRow) =>
  a.durationSec ? new Date(a.startedAt.getTime() + a.durationSec * 1000) : null;

export const isPastDeadline = (a: AttemptRow, graceMs = GRACE_MS) => {
  const d = deadlineOf(a);
  return d !== null && Date.now() > d.getTime() + graceMs;
};

/** Lấy lượt làm THUỘC VỀ userId; lượt của người khác trả về 404 (không lộ sự tồn tại). */
export async function getOwnedAttempt(userId: string, attemptId: string, tx: DB | Tx = db) {
  if (!/^[0-9a-f-]{36}$/i.test(attemptId)) throw notFound('Lượt làm bài');
  const [row] = await tx
    .select()
    .from(attempts)
    .where(and(eq(attempts.id, attemptId), eq(attempts.userId, userId)))
    .limit(1);
  if (!row) throw notFound('Lượt làm bài');
  return row;
}

/** Chấm toàn bộ và chốt lượt làm. Idempotent nhờ điều kiện submitted_at IS NULL. */
export async function finalizeAttempt(userId: string, attemptId: string) {
  return db.transaction(async (tx) => {
    const attempt = await getOwnedAttempt(userId, attemptId, tx);
    if (attempt.submittedAt) return attempt;

    const qs = await tx.select().from(questions).where(inArray(questions.id, attempt.questionIds));
    const answers = await tx.select().from(attemptAnswers).where(eq(attemptAnswers.attemptId, attempt.id));
    const byQ = new Map(qs.map((q) => [q.id, q]));

    let earned = 0;
    let max = 0;
    let correct = 0;
    for (const qid of attempt.questionIds) {
      const q = byQ.get(qid);
      if (q) max += MAX_POINTS[q.type];
    }
    for (const a of answers) {
      const q = byQ.get(a.questionId);
      if (!q) continue;
      const g = grade(q.type, q.answer, a.response);
      earned += g.points;
      if (g.isCorrect) correct++;
      if (a.isCorrect === null) {
        await tx.update(attemptAnswers).set(g).where(eq(attemptAnswers.id, a.id));
      }
    }

    const elapsed = Math.round((Date.now() - attempt.startedAt.getTime()) / 1000);
    const [updated] = await tx
      .update(attempts)
      .set({
        submittedAt: new Date(),
        timeSpentSec: attempt.durationSec ? Math.min(elapsed, attempt.durationSec) : elapsed,
        correctCount: correct,
        score: max > 0 ? Math.round((earned / max) * 100) / 10 : 0,
      })
      .where(and(eq(attempts.id, attempt.id), isNull(attempts.submittedAt)))
      .returning();
    return updated ?? (await getOwnedAttempt(userId, attemptId, tx));
  });
}

/** Bài thi quá hạn mà chưa nộp (đóng trình duyệt, mất mạng...) → tự chốt khi được đọc lại. */
export async function autoFinalizeIfExpired(userId: string, attempt: AttemptRow) {
  if (!attempt.submittedAt && attempt.mode === 'exam' && isPastDeadline(attempt)) {
    return finalizeAttempt(userId, attempt.id);
  }
  return attempt;
}

/**
 * Dữ liệu trả về cho client. Đáp án/lời giải chỉ lộ khi:
 *  - lượt làm đã nộp, hoặc
 *  - chế độ luyện tập và câu đó đã được trả lời.
 */
export async function buildAttemptView(attempt: AttemptRow) {
  const qs = await db.select().from(questions).where(inArray(questions.id, attempt.questionIds));
  const answers = await db.select().from(attemptAnswers).where(eq(attemptAnswers.attemptId, attempt.id));
  const chapter = attempt.chapterId
    ? (await db.select({ slug: chapters.slug, title: chapters.title }).from(chapters).where(eq(chapters.id, attempt.chapterId)))[0] ?? null
    : null;
  const exam = attempt.examId
    ? (await db.select({ slug: exams.slug, title: exams.title }).from(exams).where(eq(exams.id, attempt.examId)))[0] ?? null
    : null;
  const qMap = new Map(qs.map((q) => [q.id, q]));
  const aMap = new Map(answers.map((a) => [a.questionId, a]));
  const submitted = attempt.submittedAt !== null;

  return {
    id: attempt.id,
    mode: attempt.mode,
    chapter,
    exam,
    startedAt: attempt.startedAt,
    submittedAt: attempt.submittedAt,
    durationSec: attempt.durationSec,
    deadline: deadlineOf(attempt),
    serverNow: new Date(),
    timeSpentSec: attempt.timeSpentSec,
    score: attempt.score,
    correctCount: attempt.correctCount,
    totalCount: attempt.totalCount,
    questions: attempt.questionIds.flatMap((qid) => {
      const q = qMap.get(qid);
      if (!q) return [];
      const a = aMap.get(qid);
      const reveal = submitted || (attempt.mode === 'practice' && a !== undefined);
      return [
        {
          id: q.id,
          type: q.type,
          difficulty: q.difficulty,
          content: q.content,
          options: q.options,
          maxPoints: MAX_POINTS[q.type],
          response: a?.response ?? null,
          result: reveal
            ? {
                isCorrect: a?.isCorrect ?? false,
                points: a?.points ?? 0,
                correctAnswer: q.answer,
                solutionSteps: q.solutionSteps,
              }
            : null,
        },
      ];
    }),
  };
}

export async function upsertAnswer(attemptId: string, questionId: number, response: AnswerResponse, graded?: ReturnType<typeof grade>) {
  const values = {
    attemptId,
    questionId,
    response,
    isCorrect: graded?.isCorrect ?? null,
    points: graded?.points ?? null,
    maxPoints: graded?.maxPoints ?? null,
    answeredAt: new Date(),
  };
  await db
    .insert(attemptAnswers)
    .values(values)
    .onConflictDoUpdate({
      target: [attemptAnswers.attemptId, attemptAnswers.questionId],
      set: { response, isCorrect: values.isCorrect, points: values.points, maxPoints: values.maxPoints, answeredAt: values.answeredAt },
    });
}

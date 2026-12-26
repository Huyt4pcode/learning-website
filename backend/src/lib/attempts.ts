import { and, eq, inArray, isNull, sql } from 'drizzle-orm';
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
    const toGrade: { id: number; g: ReturnType<typeof grade> }[] = [];
    for (const a of answers) {
      const q = byQ.get(a.questionId);
      if (!q) continue;
      const g = grade(q.type, q.answer, a.response);
      earned += g.points;
      if (g.isCorrect) correct++;
      if (a.isCorrect === null) toGrade.push({ id: a.id, g });
    }
    // Ghi điểm mọi câu nháp bằng MỘT câu lệnh (thay vì một UPDATE cho mỗi câu).
    if (toGrade.length) {
      const rows = sql.join(
        toGrade.map(({ id, g }) => sql`(${id}::int, ${g.isCorrect}::boolean, ${g.points}::real, ${g.maxPoints}::real)`),
        sql`, `,
      );
      await tx.execute(sql`
        update ${attemptAnswers} as a
        set is_correct = v.ok, points = v.pts, max_points = v.mx
        from (values ${rows}) as v(id, ok, pts, mx)
        where a.id = v.id`);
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
  // Các truy vấn độc lập → chạy song song (mỗi truy vấn một kết nối trong pool).
  const [qs, answers, chapter, exam] = await Promise.all([
    db.select().from(questions).where(inArray(questions.id, attempt.questionIds.concat(-1))),
    db.select().from(attemptAnswers).where(eq(attemptAnswers.attemptId, attempt.id)),
    attempt.chapterId
      ? db.select({ slug: chapters.slug, title: chapters.title }).from(chapters).where(eq(chapters.id, attempt.chapterId)).then((r) => r[0] ?? null)
      : null,
    attempt.examId
      ? db.select({ slug: exams.slug, title: exams.title }).from(exams).where(eq(exams.id, attempt.examId)).then((r) => r[0] ?? null)
      : null,
  ]);
  const qMap = new Map(qs.map((q) => [q.id, q]));
  const aMap = new Map(answers.map((a) => [a.questionId, a]));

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
      return q ? [questionView(attempt, q, aMap.get(qid))] : [];
    }),
  };
}

type QuestionRow = typeof questions.$inferSelect;
type AnswerRow = typeof attemptAnswers.$inferSelect;

/** Một câu trong lượt làm, kèm đáp án/lời giải nếu đã được phép lộ. */
export function questionView(attempt: AttemptRow, q: QuestionRow, a: AnswerRow | undefined) {
  const reveal = attempt.submittedAt !== null || (attempt.mode === 'practice' && a !== undefined);
  return {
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
  };
}

type AnswerInput = { questionId: number; response: AnswerResponse; graded?: ReturnType<typeof grade> };

/**
 * Lưu (hoặc ghi đè) câu trả lời bằng một câu lệnh, kể cả khi lưu nhiều câu một lúc.
 * Câu đã chấm (is_correct khác null) KHÔNG bị ghi đè: chỉ các dòng thật sự được ghi mới được trả về,
 * nhờ đó "mỗi câu luyện tập chỉ trả lời một lần" được đảm bảo nguyên tử, không cần đọc trước.
 */
export async function upsertAnswers(attemptId: string, items: AnswerInput[]) {
  if (!items.length) return [];
  const now = new Date();
  return db
    .insert(attemptAnswers)
    .values(
      items.map((it) => ({
        attemptId,
        questionId: it.questionId,
        response: it.response,
        isCorrect: it.graded?.isCorrect ?? null,
        points: it.graded?.points ?? null,
        maxPoints: it.graded?.maxPoints ?? null,
        answeredAt: now,
      })),
    )
    .onConflictDoUpdate({
      target: [attemptAnswers.attemptId, attemptAnswers.questionId],
      set: {
        response: sql`excluded.response`,
        isCorrect: sql`excluded.is_correct`,
        points: sql`excluded.points`,
        maxPoints: sql`excluded.max_points`,
        answeredAt: sql`excluded.answered_at`,
      },
      setWhere: isNull(attemptAnswers.isCorrect),
    })
    .returning();
}

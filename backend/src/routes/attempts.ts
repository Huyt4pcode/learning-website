import { Router } from 'express';
import { and, asc, desc, eq, inArray, isNotNull, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db/client.js';
import { attemptAnswers, attempts, chapters, exams, questions, type AnswerResponse, type QuestionType } from '../db/schema.js';
import {
  autoFinalizeIfExpired,
  buildAttemptView,
  finalizeAttempt,
  getOwnedAttempt,
  isPastDeadline,
  upsertAnswer,
} from '../lib/attempts.js';
import { grade, isResponseShapeValid } from '../lib/grading.js';
import { HttpError, notFound } from '../lib/http.js';
import { requireAuth, userIdOf } from '../middleware/auth.js';

export const attemptsRouter = Router();
attemptsRouter.use(requireAuth);

const CreateBody = z.discriminatedUnion('mode', [
  z.object({
    mode: z.literal('practice'),
    /** chapter: luyện theo chương; mistakes: luyện lại các câu hay sai. */
    source: z.enum(['chapter', 'mistakes']).default('chapter'),
    chapterSlug: z.string().optional(),
    questionCount: z.number().int().min(1).max(50).default(20),
  }),
  z.object({
    mode: z.literal('exam'),
    /** Đề có sẵn: cấu trúc và thời gian lấy từ đề, bỏ qua questionCount/durationMin. */
    examSlug: z.string().optional(),
    chapterSlug: z.string().optional(),
    questionCount: z.number().int().min(1).max(50).default(10),
    durationMin: z.number().int().min(1).max(180).default(15),
  }),
]);

const ResponseSchema: z.ZodType<AnswerResponse> = z.union([
  z.object({ index: z.number().int().min(0).max(9) }).strict(),
  z.object({ values: z.array(z.boolean().nullable()).min(1).max(10) }).strict(),
  z.object({ text: z.string().max(100) }).strict(),
]);
const AnswerBody = z.object({ response: ResponseSchema });
const SubmitBody = z
  .object({ answers: z.array(z.object({ questionId: z.number().int(), response: ResponseSchema })).max(100).optional() })
  .default({});

async function findChapter(slug: string) {
  const [c] = await db.select().from(chapters).where(eq(chapters.slug, slug)).limit(1);
  if (!c) throw notFound('Chương');
  return c;
}

/** Rút ngẫu nhiên `n` câu dạng `type` từ các chương cho trước. */
async function pickRandom(chapterIds: number[], type: QuestionType, n: number) {
  if (n <= 0) return [];
  const rows = await db
    .select({ id: questions.id })
    .from(questions)
    .where(and(inArray(questions.chapterId, chapterIds.concat(-1)), eq(questions.type, type)))
    .orderBy(sql`random()`)
    .limit(n);
  return rows.map((r) => r.id);
}

attemptsRouter.post('/', async (req, res) => {
  const userId = userIdOf(req);
  const body = CreateBody.parse(req.body);
  let chapterId: number | null = null;
  let examId: number | null = null;
  let durationSec: number | null = body.mode === 'exam' ? body.durationMin * 60 : null;
  let questionIds: number[];

  if (body.mode === 'practice' && body.source === 'mistakes') {
    const rows = await db
      .select({ questionId: attemptAnswers.questionId })
      .from(attemptAnswers)
      .innerJoin(attempts, eq(attempts.id, attemptAnswers.attemptId))
      .where(and(eq(attempts.userId, userId), eq(attemptAnswers.isCorrect, false)))
      .groupBy(attemptAnswers.questionId)
      .orderBy(desc(sql`count(*)`), desc(sql`max(${attemptAnswers.answeredAt})`))
      .limit(body.questionCount);
    questionIds = rows.map((r) => r.questionId);
  } else if (body.mode === 'practice') {
    if (!body.chapterSlug) throw new HttpError(400, 'validation_error', 'Cần chọn chương để luyện tập');
    chapterId = (await findChapter(body.chapterSlug)).id;
    const rows = await db
      .select({ id: questions.id })
      .from(questions)
      .where(eq(questions.chapterId, chapterId))
      .orderBy(asc(questions.type), asc(questions.difficulty), asc(questions.id)) // enum: trắc nghiệm → đúng/sai → trả lời ngắn
      .limit(body.questionCount);
    questionIds = rows.map((r) => r.id);
  } else if (body.examSlug) {
    const [exam] = await db.select().from(exams).where(eq(exams.slug, body.examSlug)).limit(1);
    if (!exam) throw notFound('Đề thi');
    examId = exam.id;
    durationSec = exam.durationMin * 60;
    const scope = await db.select({ id: chapters.id }).from(chapters).where(inArray(chapters.slug, exam.chapterSlugs));
    const ids = scope.map((c) => c.id);
    // Đề thi theo cấu trúc: Phần I trắc nghiệm → II đúng/sai → III trả lời ngắn.
    questionIds = [
      ...(await pickRandom(ids, 'multiple_choice', exam.mcCount)),
      ...(await pickRandom(ids, 'true_false', exam.tfCount)),
      ...(await pickRandom(ids, 'short_answer', exam.saCount)),
    ];
  } else {
    chapterId = body.chapterSlug ? (await findChapter(body.chapterSlug)).id : null;
    const rows = await db
      .select({ id: questions.id })
      .from(questions)
      .where(chapterId ? eq(questions.chapterId, chapterId) : undefined)
      .orderBy(sql`random()`)
      .limit(body.questionCount);
    // Sắp theo dạng câu như đề thi: Phần I trắc nghiệm → II đúng/sai → III trả lời ngắn.
    const types = await db.select({ id: questions.id, type: questions.type }).from(questions).where(inArray(questions.id, rows.map((r) => r.id).concat(-1)));
    const order = { multiple_choice: 0, true_false: 1, short_answer: 2 } as const;
    const typeOf = new Map(types.map((t) => [t.id, order[t.type]]));
    questionIds = rows.map((r) => r.id).sort((a, b) => (typeOf.get(a) ?? 0) - (typeOf.get(b) ?? 0));
  }

  if (!questionIds.length) throw new HttpError(422, 'no_questions', 'Chưa có câu hỏi phù hợp');

  const [attempt] = await db
    .insert(attempts)
    .values({
      userId,
      mode: body.mode,
      chapterId,
      examId,
      questionIds,
      totalCount: questionIds.length,
      durationSec,
    })
    .returning();
  res.status(201).json({ attempt: await buildAttemptView(attempt!) });
});

attemptsRouter.get('/', async (req, res) => {
  const userId = userIdOf(req);
  const limit = Math.min(Number(req.query.limit) || 30, 100);
  const rows = await db
    .select({
      id: attempts.id,
      mode: attempts.mode,
      chapterTitle: chapters.title,
      chapterSlug: chapters.slug,
      examTitle: exams.title,
      examSlug: exams.slug,
      startedAt: attempts.startedAt,
      submittedAt: attempts.submittedAt,
      durationSec: attempts.durationSec,
      score: attempts.score,
      correctCount: attempts.correctCount,
      totalCount: attempts.totalCount,
    })
    .from(attempts)
    .leftJoin(chapters, eq(chapters.id, attempts.chapterId))
    .leftJoin(exams, eq(exams.id, attempts.examId))
    .where(eq(attempts.userId, userId))
    .orderBy(desc(attempts.startedAt))
    .limit(limit);
  res.json({ attempts: rows });
});

attemptsRouter.get('/:id', async (req, res) => {
  const userId = userIdOf(req);
  const attempt = await autoFinalizeIfExpired(userId, await getOwnedAttempt(userId, req.params.id));
  res.json({ attempt: await buildAttemptView(attempt) });
});

attemptsRouter.put('/:id/answers/:questionId', async (req, res) => {
  const userId = userIdOf(req);
  const questionId = Number(req.params.questionId);
  const { response } = AnswerBody.parse(req.body);
  const attempt = await getOwnedAttempt(userId, req.params.id);

  if (attempt.submittedAt) throw new HttpError(409, 'already_submitted', 'Bài đã nộp');
  if (attempt.mode === 'exam' && isPastDeadline(attempt)) {
    await finalizeAttempt(userId, attempt.id);
    throw new HttpError(409, 'time_up', 'Đã hết giờ làm bài');
  }
  if (!attempt.questionIds.includes(questionId)) throw notFound('Câu hỏi trong lượt làm');

  const [q] = await db.select().from(questions).where(eq(questions.id, questionId)).limit(1);
  if (!q) throw notFound('Câu hỏi');
  if (!isResponseShapeValid(q.type, response, q.options?.length ?? 0)) {
    throw new HttpError(400, 'validation_error', 'Câu trả lời không đúng định dạng của loại câu hỏi');
  }

  if (attempt.mode === 'practice') {
    // Luyện tập: chấm ngay, trả lời giải; mỗi câu chỉ được trả lời một lần.
    const [existing] = await db
      .select({ id: attemptAnswers.id })
      .from(attemptAnswers)
      .where(and(eq(attemptAnswers.attemptId, attempt.id), eq(attemptAnswers.questionId, questionId), isNotNull(attemptAnswers.isCorrect)));
    if (existing) throw new HttpError(409, 'already_answered', 'Câu này đã được trả lời');
    await upsertAnswer(attempt.id, questionId, response, grade(q.type, q.answer, response));
  } else {
    // Thi thử: chỉ lưu nháp (đồng bộ đa thiết bị), chấm khi nộp.
    await upsertAnswer(attempt.id, questionId, response);
  }
  const view = await buildAttemptView(attempt);
  res.json({ question: view.questions.find((x) => x.id === questionId) });
});

attemptsRouter.post('/:id/submit', async (req, res) => {
  const userId = userIdOf(req);
  const body = SubmitBody.parse(req.body ?? {});
  const attempt = await getOwnedAttempt(userId, req.params.id);
  if (attempt.submittedAt) throw new HttpError(409, 'already_submitted', 'Bài đã nộp');

  // Đáp án gửi kèm khi nộp chỉ được nhận nếu còn trong thời gian (cộng ân hạn).
  if (body.answers?.length && !(attempt.mode === 'exam' && isPastDeadline(attempt))) {
    const qs = await db.select().from(questions).where(inArray(questions.id, attempt.questionIds));
    const qMap = new Map(qs.map((q) => [q.id, q]));
    for (const a of body.answers) {
      const q = qMap.get(a.questionId);
      if (!q || !isResponseShapeValid(q.type, a.response, q.options?.length ?? 0)) continue;
      if (attempt.mode === 'practice') continue; // luyện tập đã chấm từng câu
      await upsertAnswer(attempt.id, a.questionId, a.response);
    }
  }
  const finalized = await finalizeAttempt(userId, attempt.id);
  res.json({ attempt: await buildAttemptView(finalized) });
});

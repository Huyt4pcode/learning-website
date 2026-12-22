import { Router } from 'express';
import { and, avg, count, desc, eq, isNotNull, max, sql } from 'drizzle-orm';
import { db } from '../db/client.js';
import { attemptAnswers, attempts, chapters, questions } from '../db/schema.js';
import { requireAuth, userIdOf } from '../middleware/auth.js';

export const progressRouter = Router();
progressRouter.use(requireAuth);

progressRouter.get('/summary', async (req, res) => {
  const userId = userIdOf(req);
  const mine = and(eq(attempts.userId, userId), isNotNull(attempts.submittedAt));

  const [overall] = await db
    .select({
      submittedAttempts: count(attempts.id),
      averageScore: avg(attempts.score),
      bestScore: max(attempts.score),
      examAverage: sql<string | null>`avg(${attempts.score}) filter (where ${attempts.mode} = 'exam')`,
    })
    .from(attempts)
    .where(mine);

  const [answered] = await db
    .select({
      total: count(attemptAnswers.id),
      correct: sql<number>`count(*) filter (where ${attemptAnswers.isCorrect})`.mapWith(Number),
    })
    .from(attemptAnswers)
    .innerJoin(attempts, eq(attempts.id, attemptAnswers.attemptId))
    .where(and(eq(attempts.userId, userId), isNotNull(attemptAnswers.isCorrect)));

  const byChapter = await db
    .select({
      slug: chapters.slug,
      title: chapters.title,
      semester: chapters.semester,
      attempts: count(attempts.id),
      averageScore: avg(attempts.score),
    })
    .from(attempts)
    .innerJoin(chapters, eq(chapters.id, attempts.chapterId))
    .where(mine)
    .groupBy(chapters.id)
    .orderBy(chapters.orderIndex);

  const wrongCount = sql<number>`count(*) filter (where ${attemptAnswers.isCorrect} = false)`.mapWith(Number);
  const frequentlyWrong = await db
    .select({
      questionId: questions.id,
      type: questions.type,
      content: questions.content,
      chapterTitle: chapters.title,
      chapterSlug: chapters.slug,
      wrongCount,
      totalCount: count(attemptAnswers.id),
      lastAnsweredAt: max(attemptAnswers.answeredAt),
    })
    .from(attemptAnswers)
    .innerJoin(attempts, eq(attempts.id, attemptAnswers.attemptId))
    .innerJoin(questions, eq(questions.id, attemptAnswers.questionId))
    .innerJoin(chapters, eq(chapters.id, questions.chapterId))
    .where(and(eq(attempts.userId, userId), isNotNull(attemptAnswers.isCorrect)))
    .groupBy(questions.id, chapters.id)
    .having(sql`count(*) filter (where ${attemptAnswers.isCorrect} = false) > 0`)
    .orderBy(desc(wrongCount), desc(max(attemptAnswers.answeredAt)))
    .limit(10);

  const toNum = (v: string | number | null | undefined) => (v === null || v === undefined ? null : Math.round(Number(v) * 100) / 100);
  res.json({
    submittedAttempts: overall?.submittedAttempts ?? 0,
    averageScore: toNum(overall?.averageScore),
    examAverageScore: toNum(overall?.examAverage),
    bestScore: toNum(overall?.bestScore),
    answeredQuestions: answered?.total ?? 0,
    accuracy: answered && answered.total ? Math.round((answered.correct / answered.total) * 1000) / 10 : null,
    byChapter: byChapter.map((c) => ({ ...c, averageScore: toNum(c.averageScore) })),
    frequentlyWrong,
  });
});

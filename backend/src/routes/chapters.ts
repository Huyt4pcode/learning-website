import { Router } from 'express';
import { asc, count, eq } from 'drizzle-orm';
import { db } from '../db/client.js';
import { chapters, questions } from '../db/schema.js';
import { notFound, PUBLIC_CACHE } from '../lib/http.js';

export const chaptersRouter = Router();

const chapterCols = {
  id: chapters.id,
  slug: chapters.slug,
  title: chapters.title,
  semester: chapters.semester,
  orderIndex: chapters.orderIndex,
  description: chapters.description,
  questionCount: count(questions.id),
};

// Danh mục chương là dữ liệu công khai (không chứa đáp án).
chaptersRouter.get('/', async (_req, res) => {
  const rows = await db
    .select(chapterCols)
    .from(chapters)
    .leftJoin(questions, eq(questions.chapterId, chapters.id))
    .groupBy(chapters.id)
    .orderBy(asc(chapters.orderIndex));
  res.set('Cache-Control', PUBLIC_CACHE); // chỉ cache khi truy vấn thành công
  res.json({ chapters: rows });
});

chaptersRouter.get('/:slug', async (req, res) => {
  const [row] = await db
    .select(chapterCols)
    .from(chapters)
    .leftJoin(questions, eq(questions.chapterId, chapters.id))
    .where(eq(chapters.slug, req.params.slug))
    .groupBy(chapters.id);
  if (!row) throw notFound('Chương');
  res.set('Cache-Control', PUBLIC_CACHE);
  res.json({ chapter: row });
});

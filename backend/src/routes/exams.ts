import { Router } from 'express';
import { asc } from 'drizzle-orm';
import { db } from '../db/client.js';
import { exams } from '../db/schema.js';
import { PUBLIC_CACHE } from '../lib/http.js';

export const examsRouter = Router();

export const examView = (e: typeof exams.$inferSelect) => ({
  slug: e.slug,
  title: e.title,
  description: e.description,
  semester: e.semester,
  chapterSlugs: e.chapterSlugs,
  mcCount: e.mcCount,
  tfCount: e.tfCount,
  saCount: e.saCount,
  questionCount: e.mcCount + e.tfCount + e.saCount,
  durationMin: e.durationMin,
});

// Danh mục đề là dữ liệu công khai (chỉ cấu trúc, không có câu hỏi).
examsRouter.get('/', async (_req, res) => {
  const rows = await db.select().from(exams).orderBy(asc(exams.orderIndex));
  res.set('Cache-Control', PUBLIC_CACHE); // chỉ cache khi truy vấn thành công
  res.json({ exams: rows.map(examView) });
});

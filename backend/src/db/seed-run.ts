import { eq } from 'drizzle-orm';
import type { DB } from './client.js';
import { chapters, exams, questions } from './schema.js';
import { CHAPTERS, EXAMS, QUESTIONS } from './seed-data.js';

/**
 * Idempotent, chạy lại an toàn mỗi lần deploy:
 *  - chương và đề thi: upsert theo slug;
 *  - câu hỏi: chỉ chèn câu có nội dung chưa tồn tại trong chương (không sửa/xoá câu cũ,
 *    vì lịch sử làm bài của học sinh đang tham chiếu tới chúng).
 */
export async function seedDatabase(db: DB, log: (msg: string) => void = console.log) {
  await db.transaction(async (tx) => {
    for (const [i, c] of CHAPTERS.entries()) {
      const [row] = await tx
        .insert(chapters)
        .values({ ...c, orderIndex: i + 1 })
        .onConflictDoUpdate({
          target: chapters.slug,
          set: { title: c.title, semester: c.semester, description: c.description, orderIndex: i + 1 },
        })
        .returning({ id: chapters.id });
      const qs = QUESTIONS[c.slug];
      if (!row || !qs?.length) continue;
      const existing = await tx.select({ content: questions.content }).from(questions).where(eq(questions.chapterId, row.id));
      const have = new Set(existing.map((q) => q.content));
      const fresh = qs.filter((q) => !have.has(q.content));
      if (!fresh.length) continue;
      await tx.insert(questions).values(fresh.map((q) => ({ ...q, chapterId: row.id })));
      log(`  + ${fresh.length} câu hỏi cho "${c.title}"`);
    }

    for (const [i, e] of EXAMS.entries()) {
      const values = { ...e, chapterSlugs: [...e.chapterSlugs], orderIndex: i + 1 };
      await tx.insert(exams).values(values).onConflictDoUpdate({ target: exams.slug, set: values });
    }
    log(`  ✓ ${EXAMS.length} đề thi`);
  });
}

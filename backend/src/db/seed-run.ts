import { eq } from 'drizzle-orm';
import type { DB } from './client.js';
import { chapters, questions } from './schema.js';
import { CHAPTERS, QUESTIONS } from './seed-data.js';

/** Idempotent: upsert chương theo slug; câu hỏi chỉ chèn khi chương đó chưa có câu nào. */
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
      const existing = await tx.select({ id: questions.id }).from(questions).where(eq(questions.chapterId, row.id)).limit(1);
      if (existing.length) continue;
      await tx.insert(questions).values(qs.map((q) => ({ ...q, chapterId: row.id })));
      log(`  + ${qs.length} câu hỏi cho "${c.title}"`);
    }
  });
}

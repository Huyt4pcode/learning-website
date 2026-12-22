import { defineConfig } from 'drizzle-kit';

// `npm run db:generate` chỉ đọc schema để sinh file SQL migration vào ./drizzle,
// không cần kết nối DB. File SQL sinh ra dùng chung cho PGlite (local) và PostgreSQL (prod).
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema.ts',
  out: './drizzle',
});

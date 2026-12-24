import { config } from './config.js';
import { db, dbHandle } from './db/client.js';
import { seedDatabase } from './db/seed-run.js';
import { createApp } from './app.js';

// Dev (PGlite): tự migrate + seed (idempotent) khi khởi động để chạy được ngay.
// Production: migration chạy ở bước build (Vercel) hoặc start command (Render).
if (dbHandle.driver === 'pglite') {
  await dbHandle.migrate();
  await seedDatabase(db, () => {});
}

const app = createApp();

// Trên Vercel, app chạy như một Vercel Function: Vercel dùng `export default app`, không cần listen().
// Ở nơi khác (local, Render, VPS) tự mở cổng như server Node bình thường.
if (!process.env.VERCEL) {
  const server = app.listen(config.port, () => {
    console.log(`✓ API chạy tại http://localhost:${config.port} (db: ${dbHandle.driver}, env: ${config.env})`);
    console.log(`  CORS origins: ${config.corsOrigins.join(', ') || '(none)'}`);
  });
  const shutdown = () => {
    server.close(async () => {
      await dbHandle.close();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

export default app;

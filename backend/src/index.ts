import { config } from './config.js';
import { db, dbHandle } from './db/client.js';
import { seedDatabase } from './db/seed-run.js';
import app from './app.js';

// Không dùng top-level await: Vercel Functions cần module trả về `export default app` ngay.
// Trên Vercel: Vercel gọi app như một Function, không cần listen(); migration chạy ở bước build.
// Nơi khác (local, Render, VPS): tự mở cổng; riêng PGlite (dev) tự migrate + seed trước.
if (!process.env.VERCEL) {
  void (async () => {
    if (dbHandle.driver === 'pglite') {
      await dbHandle.migrate();
      await seedDatabase(db, () => {});
    }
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
  })().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

export default app;

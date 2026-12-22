import { config } from './config.js';
import { db, dbHandle } from './db/client.js';
import { seedDatabase } from './db/seed-run.js';
import { createApp } from './app.js';

// Dev (PGlite): tự migrate + seed (idempotent) khi khởi động để chạy được ngay.
// Production: chạy `npm run db:migrate` / `db:seed` như bước release riêng.
if (dbHandle.driver === 'pglite') {
  await dbHandle.migrate();
  await seedDatabase(db, () => {});
}

const server = createApp().listen(config.port, () => {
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

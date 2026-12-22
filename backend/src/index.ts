import { config } from './config.js';
import { dbHandle } from './db/client.js';
import { createApp } from './app.js';

// Dev (PGlite): tự áp dụng migration khi khởi động cho tiện.
// Production: chạy `npm run db:migrate` như một bước release riêng.
if (dbHandle.driver === 'pglite') await dbHandle.migrate();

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

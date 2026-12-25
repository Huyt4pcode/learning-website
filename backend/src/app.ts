import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { sql } from 'drizzle-orm';
import { config } from './config.js';
import { db, dbHandle } from './db/client.js';
import { errorHandler, notFoundHandler } from './middleware/error.js';
import { attemptsRouter } from './routes/attempts.js';
import { authRouter } from './routes/auth.js';
import { chaptersRouter } from './routes/chapters.js';
import { examsRouter } from './routes/exams.js';
import { progressRouter } from './routes/progress.js';

const OPENAPI_FILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../openapi.yaml');

export function isOriginAllowed(origin: string) {
  return config.corsOrigins.includes(origin) || (config.corsOriginRegex?.test(origin) ?? false);
}

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', config.trustProxy);

  app.use(helmet());
  app.use(
    cors({
      // Whitelist theo env; request không có Origin (curl, health check) vẫn được phép.
      origin: (origin, cb) => cb(null, !origin || isOriginAllowed(origin)),
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
      maxAge: 600,
    }),
  );
  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());

  const health: express.RequestHandler = async (_req, res) => {
    try {
      await db.execute(sql`select 1`);
      res.json({ status: 'ok', db: 'up', driver: dbHandle.driver, uptimeSec: Math.round(process.uptime()), time: new Date() });
    } catch {
      res.status(503).json({ status: 'degraded', db: 'down' });
    }
  };
  app.get('/health', health);
  app.get('/api/health', health);
  app.get('/openapi.yaml', (_req, res) => res.type('application/yaml').sendFile(OPENAPI_FILE));

  app.use('/api/auth', authRouter);
  app.use('/api/chapters', chaptersRouter);
  app.use('/api/exams', examsRouter);
  app.use('/api/attempts', attemptsRouter);
  app.use('/api/progress', progressRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

/** Instance dùng chung; Vercel cũng tự dò file app.* và cần `export default`. */
const app = createApp();
export default app;

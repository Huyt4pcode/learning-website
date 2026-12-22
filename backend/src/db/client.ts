import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { config } from '../config.js';
import * as schema from './schema.js';

/** Kiểu chung cho cả node-postgres (prod) và PGlite (dev). */
export type DB = PgDatabase<PgQueryResultHKT, typeof schema>;

export const MIGRATIONS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../drizzle');

type Handle = { db: DB; driver: 'postgres' | 'pglite'; migrate: () => Promise<void>; close: () => Promise<void> };

async function connect(): Promise<Handle> {
  if (config.databaseUrl) {
    const { default: pg } = await import('pg');
    const { drizzle } = await import('drizzle-orm/node-postgres');
    const { migrate } = await import('drizzle-orm/node-postgres/migrator');
    const pool = new pg.Pool({ connectionString: config.databaseUrl, max: 10 });
    const db = drizzle(pool, { schema });
    return {
      db: db as unknown as DB,
      driver: 'postgres',
      migrate: () => migrate(db, { migrationsFolder: MIGRATIONS_DIR }),
      close: () => pool.end(),
    };
  }

  // Dev/test: PostgreSQL chạy trong tiến trình (WASM), dữ liệu lưu ở thư mục PGLITE_DIR.
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const dir = path.resolve(config.pgliteDir);
  mkdirSync(dir, { recursive: true });
  const release = acquireLock(dir);
  const client = new PGlite(dir);
  const db = drizzle(client, { schema });
  return {
    db: db as unknown as DB,
    driver: 'pglite',
    migrate: () => migrate(db, { migrationsFolder: MIGRATIONS_DIR }),
    close: async () => {
      await client.close();
      release();
    },
  };
}

/**
 * PGlite chỉ cho MỘT tiến trình mở một thư mục dữ liệu; hai tiến trình cùng mở sẽ làm hỏng dữ liệu.
 * Khoá bằng file chứa PID; khoá của tiến trình đã chết được tự gỡ.
 */
function acquireLock(dir: string) {
  const lockFile = `${dir}.lock`;
  try {
    const pid = Number(readFileSync(lockFile, 'utf8'));
    if (pid && pid !== process.pid && isAlive(pid)) {
      console.error(
        `❌ Thư mục PGlite "${dir}" đang được tiến trình PID ${pid} sử dụng (vd: một "npm run dev" khác).\n` +
          '   Hãy dừng tiến trình đó trước, hoặc đặt PGLITE_DIR khác / dùng DATABASE_URL.',
      );
      process.exit(1);
    }
  } catch {
    /* chưa có khoá */
  }
  writeFileSync(lockFile, String(process.pid));
  const release = () => rmSync(lockFile, { force: true });
  process.once('exit', release);
  return release;
}

function isAlive(pid: number) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return (e as NodeJS.ErrnoException).code === 'EPERM';
  }
}

export const dbHandle = await connect();
export const db = dbHandle.db;

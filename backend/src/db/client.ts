import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { drizzle as drizzlePg } from 'drizzle-orm/node-postgres';
import { migrate as migratePg } from 'drizzle-orm/node-postgres/migrator';
import pg from 'pg';
import { config } from '../config.js';
import * as schema from './schema.js';

/** Kiểu chung cho cả node-postgres (prod) và PGlite (dev). */
export type DB = PgDatabase<PgQueryResultHKT, typeof schema>;

export const MIGRATIONS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../drizzle');

type Handle = { db: DB; driver: 'postgres' | 'pglite'; migrate: () => Promise<void>; close: () => Promise<void> };

// Khởi tạo ĐỒNG BỘ (không top-level await) để chạy được cả trên Vercel Functions.
function connect(): Handle {
  if (config.databaseUrl) {
    const pool = new pg.Pool({ connectionString: config.databaseUrl, max: 10 });
    const db = drizzlePg(pool, { schema });
    return {
      db: db as unknown as DB,
      driver: 'postgres',
      migrate: () => migratePg(db, { migrationsFolder: MIGRATIONS_DIR }),
      close: () => pool.end(),
    };
  }

  // Dev/test: PostgreSQL chạy trong tiến trình (WASM), dữ liệu lưu ở thư mục PGLITE_DIR.
  // Nạp PGlite bằng require đồng bộ, chỉ ở nhánh này: production (DATABASE_URL) không phải
  // tải thư viện WASM nặng nên cold start nhanh hơn.
  const require = createRequire(import.meta.url);
  const { PGlite } = require('@electric-sql/pglite') as typeof import('@electric-sql/pglite');
  const { drizzle: drizzlePglite } = require('drizzle-orm/pglite') as typeof import('drizzle-orm/pglite');
  const { migrate: migratePglite } = require('drizzle-orm/pglite/migrator') as typeof import('drizzle-orm/pglite/migrator');
  const dir = path.resolve(config.pgliteDir);
  mkdirSync(dir, { recursive: true });
  const release = acquireLock(dir);
  const client = new PGlite(dir);
  const db = drizzlePglite(client, { schema });
  return {
    db: db as unknown as DB,
    driver: 'pglite',
    migrate: () => migratePglite(db, { migrationsFolder: MIGRATIONS_DIR }),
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
  const lockOwner = () => {
    try {
      const pid = Number(readFileSync(lockFile, 'utf8'));
      return pid && pid !== process.pid && isAlive(pid) ? pid : 0;
    } catch {
      return 0; // chưa có khoá
    }
  };
  // Khi `tsx watch` khởi động lại, tiến trình cũ có thể chưa thoát hẳn → chờ tối đa 10 giây.
  const deadline = Date.now() + 10_000;
  const sleeper = new Int32Array(new SharedArrayBuffer(4));
  let pid = lockOwner();
  while (pid && Date.now() < deadline) {
    Atomics.wait(sleeper, 0, 0, 250);
    pid = lockOwner();
  }
  if (pid) {
    console.error(
      `❌ Thư mục PGlite "${dir}" đang được tiến trình PID ${pid} sử dụng (vd: một "npm run dev" khác).\n` +
        '   Hãy dừng tiến trình đó trước, hoặc đặt PGLITE_DIR khác / dùng DATABASE_URL.',
    );
    process.exit(1);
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

export const dbHandle = connect();
export const db = dbHandle.db;

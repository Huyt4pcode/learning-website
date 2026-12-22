import { z } from 'zod';

const bool = z
  .string()
  .optional()
  .transform((v) => (v === undefined || v === '' ? undefined : ['1', 'true', 'yes'].includes(v.toLowerCase())));

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
  DATABASE_URL: z.string().optional().transform((v) => (v ? v : undefined)),
  PGLITE_DIR: z.string().default('./.data/pglite'),
  JWT_ACCESS_SECRET: z.string().optional(),
  ACCESS_TOKEN_TTL_SEC: z.coerce.number().int().positive().default(900),
  REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().positive().default(30),
  CORS_ORIGINS: z.string().default(''),
  CORS_ORIGIN_REGEX: z.string().optional(),
  COOKIE_SAMESITE: z.enum(['lax', 'strict', 'none']).default('lax'),
  COOKIE_SECURE: bool,
  COOKIE_DOMAIN: z.string().optional(),
});

const parsed = EnvSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('❌ Biến môi trường không hợp lệ:', z.treeifyError(parsed.error));
  process.exit(1);
}
const env = parsed.data;
const isProd = env.NODE_ENV === 'production';

if (isProd && !env.DATABASE_URL) {
  console.error('❌ Production yêu cầu DATABASE_URL (PostgreSQL managed). PGlite chỉ dùng cho dev/test.');
  process.exit(1);
}
if (!env.JWT_ACCESS_SECRET || env.JWT_ACCESS_SECRET.length < 32) {
  if (isProd) {
    console.error('❌ JWT_ACCESS_SECRET phải có >= 32 ký tự.');
    process.exit(1);
  }
  console.warn('⚠️  JWT_ACCESS_SECRET chưa đặt/quá ngắn – dùng secret ngẫu nhiên tạm thời (access token mất hiệu lực khi restart).');
}

const sameSite = env.COOKIE_SAMESITE;
// SameSite=None chỉ được trình duyệt chấp nhận khi có Secure.
const cookieSecure = sameSite === 'none' ? true : (env.COOKIE_SECURE ?? isProd);

export const config = {
  env: env.NODE_ENV,
  isProd,
  port: env.PORT,
  trustProxy: env.TRUST_PROXY,
  databaseUrl: env.DATABASE_URL,
  pgliteDir: env.PGLITE_DIR,
  jwtSecret: new TextEncoder().encode(
    env.JWT_ACCESS_SECRET && env.JWT_ACCESS_SECRET.length >= 32
      ? env.JWT_ACCESS_SECRET
      : crypto.randomUUID() + crypto.randomUUID(),
  ),
  accessTokenTtlSec: env.ACCESS_TOKEN_TTL_SEC,
  refreshTokenTtlMs: env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
  corsOrigins: env.CORS_ORIGINS.split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean),
  corsOriginRegex: env.CORS_ORIGIN_REGEX ? new RegExp(env.CORS_ORIGIN_REGEX) : undefined,
  cookie: {
    name: 'm11_rt',
    path: '/api/auth',
    sameSite,
    secure: cookieSecure,
    domain: env.COOKIE_DOMAIN || undefined,
  },
} as const;

import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import { config } from '../config.js';
import { db } from '../db/client.js';
import { users } from '../db/schema.js';
import { HttpError } from '../lib/http.js';
import { getDummyHash, hashPassword, verifyPassword } from '../lib/password.js';
import {
  clearRefreshCookie,
  issueRefreshToken,
  revokeRefreshToken,
  rotateRefreshToken,
  setRefreshCookie,
  signAccessToken,
} from '../lib/tokens.js';
import { requireAuth, requireCsrfHeader, userIdOf } from '../middleware/auth.js';

export const authRouter = Router();

const credentialLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: config.isProd ? 20 : 200,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: { code: 'rate_limited', message: 'Thử lại sau ít phút' } },
});

const email = z.email().max(254).transform((s) => s.trim().toLowerCase());
const RegisterBody = z.object({
  email,
  password: z.string().min(8, 'Mật khẩu tối thiểu 8 ký tự').max(128),
  displayName: z.string().trim().min(1).max(60),
});
const LoginBody = z.object({ email, password: z.string().min(1).max(128) });

type PublicUser = { id: string; email: string; displayName: string; createdAt: Date };
const publicUser = (u: PublicUser) => ({ id: u.id, email: u.email, displayName: u.displayName, createdAt: u.createdAt });
const userCols = { id: users.id, email: users.email, displayName: users.displayName, createdAt: users.createdAt };

async function sessionPayload(user: PublicUser) {
  return { user: publicUser(user), accessToken: await signAccessToken(user.id), expiresIn: config.accessTokenTtlSec };
}

authRouter.post('/register', credentialLimiter, async (req, res) => {
  const body = RegisterBody.parse(req.body);
  const passwordHash = await hashPassword(body.password);
  const inserted = await db
    .insert(users)
    .values({ email: body.email, passwordHash, displayName: body.displayName })
    .onConflictDoNothing()
    .returning(userCols);
  const user = inserted[0];
  if (!user) throw new HttpError(409, 'email_taken', 'Email đã được đăng ký');
  setRefreshCookie(res, await issueRefreshToken(user.id, req.get('user-agent')));
  res.status(201).json(await sessionPayload(user));
});

authRouter.post('/login', credentialLimiter, async (req, res) => {
  const body = LoginBody.parse(req.body);
  const [row] = await db.select().from(users).where(eq(sql`lower(${users.email})`, body.email)).limit(1);
  const ok = await verifyPassword(row?.passwordHash ?? (await getDummyHash()), body.password);
  if (!row || !ok) throw new HttpError(401, 'invalid_credentials', 'Email hoặc mật khẩu không đúng');
  setRefreshCookie(res, await issueRefreshToken(row.id, req.get('user-agent')));
  res.json(await sessionPayload(row));
});

authRouter.post('/refresh', requireCsrfHeader, async (req, res) => {
  const token: unknown = req.cookies?.[config.cookie.name];
  if (typeof token !== 'string' || !token) throw new HttpError(401, 'no_session', 'Chưa đăng nhập');
  try {
    const { userId, refreshToken } = await rotateRefreshToken(token, req.get('user-agent'));
    const [user] = await db.select(userCols).from(users).where(eq(users.id, userId)).limit(1);
    if (!user) throw new HttpError(401, 'no_session', 'Tài khoản không tồn tại');
    setRefreshCookie(res, refreshToken);
    res.json(await sessionPayload(user));
  } catch (err) {
    if (err instanceof HttpError && err.status === 401 && err.code !== 'refresh_token_stale') clearRefreshCookie(res);
    throw err;
  }
});

authRouter.post('/logout', requireCsrfHeader, async (req, res) => {
  const token: unknown = req.cookies?.[config.cookie.name];
  if (typeof token === 'string' && token) await revokeRefreshToken(token);
  clearRefreshCookie(res);
  res.status(204).end();
});

authRouter.get('/me', requireAuth, async (req, res) => {
  const [user] = await db.select(userCols).from(users).where(eq(users.id, userIdOf(req))).limit(1);
  if (!user) throw new HttpError(401, 'no_session', 'Tài khoản không tồn tại');
  res.json({ user: publicUser(user) });
});

import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { and, eq, isNull } from 'drizzle-orm';
import { jwtVerify, SignJWT } from 'jose';
import type { Response } from 'express';
import { config } from '../config.js';
import { db } from '../db/client.js';
import { refreshTokens } from '../db/schema.js';
import { HttpError } from './http.js';

const ISSUER = 'toan11-api';

export async function signAccessToken(userId: string) {
  return new SignJWT({})
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setIssuer(ISSUER)
    .setIssuedAt()
    .setExpirationTime(`${config.accessTokenTtlSec}s`)
    .sign(config.jwtSecret);
}

export async function verifyAccessToken(token: string): Promise<string> {
  const { payload } = await jwtVerify(token, config.jwtSecret, { issuer: ISSUER, algorithms: ['HS256'] });
  if (!payload.sub) throw new Error('missing sub');
  return payload.sub;
}

const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

/** Tạo refresh token mới (opaque, 256-bit), chỉ lưu hash trong DB. */
export async function issueRefreshToken(userId: string, userAgent: string | undefined, familyId: string = randomUUID()) {
  const token = randomBytes(32).toString('base64url');
  await db.insert(refreshTokens).values({
    userId,
    tokenHash: sha256(token),
    familyId,
    expiresAt: new Date(Date.now() + config.refreshTokenTtlMs),
    userAgent: userAgent?.slice(0, 255),
  });
  return token;
}

/**
 * Xoay vòng refresh token: token cũ bị thu hồi, cấp token mới cùng family.
 * Nếu token đã bị thu hồi mà vẫn được dùng lại (dấu hiệu bị đánh cắp) → thu hồi cả family.
 */
export async function rotateRefreshToken(token: string, userAgent: string | undefined) {
  const [row] = await db.select().from(refreshTokens).where(eq(refreshTokens.tokenHash, sha256(token))).limit(1);
  if (!row) throw new HttpError(401, 'invalid_refresh_token', 'Phiên đăng nhập không hợp lệ');
  if (row.revokedAt) {
    // Vừa bị xoay trong vài giây (nhiều tab refresh cùng lúc) → không coi là tấn công.
    if (Date.now() - row.revokedAt.getTime() < 10_000) {
      throw new HttpError(401, 'refresh_token_stale', 'Phiên vừa được làm mới, hãy thử lại');
    }
    await revokeFamily(row.familyId);
    throw new HttpError(401, 'refresh_token_reused', 'Phiên đăng nhập đã bị thu hồi, vui lòng đăng nhập lại');
  }
  if (row.expiresAt.getTime() < Date.now()) throw new HttpError(401, 'refresh_token_expired', 'Phiên đăng nhập đã hết hạn');

  // Chỉ một request thắng khi 2 tab refresh cùng lúc (điều kiện revoked_at IS NULL).
  const revoked = await db
    .update(refreshTokens)
    .set({ revokedAt: new Date() })
    .where(and(eq(refreshTokens.id, row.id), isNull(refreshTokens.revokedAt)))
    .returning({ id: refreshTokens.id });
  if (!revoked.length) throw new HttpError(401, 'refresh_token_stale', 'Phiên vừa được làm mới, hãy thử lại');

  const next = await issueRefreshToken(row.userId, userAgent, row.familyId);
  return { userId: row.userId, refreshToken: next };
}

export async function revokeRefreshToken(token: string) {
  await db
    .update(refreshTokens)
    .set({ revokedAt: new Date() })
    .where(and(eq(refreshTokens.tokenHash, sha256(token)), isNull(refreshTokens.revokedAt)));
}

async function revokeFamily(familyId: string) {
  await db
    .update(refreshTokens)
    .set({ revokedAt: new Date() })
    .where(and(eq(refreshTokens.familyId, familyId), isNull(refreshTokens.revokedAt)));
}

export function setRefreshCookie(res: Response, token: string) {
  res.cookie(config.cookie.name, token, {
    httpOnly: true,
    secure: config.cookie.secure,
    sameSite: config.cookie.sameSite,
    domain: config.cookie.domain,
    path: config.cookie.path,
    maxAge: config.refreshTokenTtlMs,
  });
}

export function clearRefreshCookie(res: Response) {
  res.clearCookie(config.cookie.name, {
    httpOnly: true,
    secure: config.cookie.secure,
    sameSite: config.cookie.sameSite,
    domain: config.cookie.domain,
    path: config.cookie.path,
  });
}

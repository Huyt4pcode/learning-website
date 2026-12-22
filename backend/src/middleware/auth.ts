import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../lib/http.js';
import { verifyAccessToken } from '../lib/tokens.js';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

/** Bắt buộc Bearer access token; gắn req.userId để mọi truy vấn lọc theo chủ sở hữu. */
export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.get('authorization');
  const token = header?.startsWith('Bearer ') ? header.slice(7) : undefined;
  if (!token) return next(new HttpError(401, 'unauthenticated', 'Cần đăng nhập'));
  try {
    req.userId = await verifyAccessToken(token);
    next();
  } catch {
    next(new HttpError(401, 'invalid_token', 'Phiên đăng nhập hết hạn'));
  }
}

export const userIdOf = (req: Request) => {
  if (!req.userId) throw new HttpError(401, 'unauthenticated', 'Cần đăng nhập');
  return req.userId;
};

/**
 * Chống CSRF cho endpoint dùng cookie (refresh/logout): yêu cầu header tuỳ biến.
 * Trình duyệt buộc preflight CORS cho header này, origin ngoài whitelist sẽ bị chặn.
 */
export function requireCsrfHeader(req: Request, _res: Response, next: NextFunction) {
  if (req.get('x-requested-with') !== 'fetch') {
    return next(new HttpError(403, 'csrf', 'Thiếu header X-Requested-With'));
  }
  next();
}

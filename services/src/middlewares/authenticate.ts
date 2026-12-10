import type { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, me } from '../services/authService.js';
import { UnauthorizedError } from '../utils/errors.js';
import type { AuthUser } from '../types/auth.js';

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return next(new UnauthorizedError('Token ausente'));
  }
  try {
    const token = header.slice(7);
    const payload = verifyAccessToken(token);
    req.user = await me(payload.sub);
    next();
  } catch (e) {
    next(e instanceof UnauthorizedError ? e : new UnauthorizedError('Token inválido'));
  }
}

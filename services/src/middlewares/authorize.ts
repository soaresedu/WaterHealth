import type { Request, Response, NextFunction } from 'express';
import { ForbiddenError, UnauthorizedError } from '../utils/errors.js';
import type { UserRole } from '../types/auth.js';
import { roleAllowed } from '../services/authService.js';

export function authorize(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) return next(new UnauthorizedError('Não autenticado'));
    if (!roleAllowed(req.user.role, roles)) {
      return next(new ForbiddenError('Acesso negado'));
    }
    next();
  };
}

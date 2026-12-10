import type { Request, Response } from 'express';
import * as authService from '../services/authService.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';
import { ok } from '../utils/response.js';
import { BadRequestError } from '../utils/errors.js';

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email || !password) throw new BadRequestError('email e password obrigatórios');
  const data = await authService.login(email, password);
  return ok(res, data);
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = req.body as { refreshToken?: string };
  if (!refreshToken) throw new BadRequestError('refreshToken obrigatório');
  const data = await authService.refresh(refreshToken);
  return ok(res, data);
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = req.body as { refreshToken?: string };
  await authService.logout(refreshToken);
  return ok(res, { loggedOut: true });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new BadRequestError('Não autenticado');
  const user = await authService.me(req.user.id);
  return ok(res, user);
});

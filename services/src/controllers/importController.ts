import type { Request, Response } from 'express';
import * as importService from '../services/importService.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';
import { ok } from '../utils/response.js';
import { BadRequestError } from '../utils/errors.js';

export const validate = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file?.buffer) throw new BadRequestError('Arquivo obrigatório');
  const data = importService.validateBuffer(req.file.buffer);
  return ok(res, data);
});

export const upload = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file?.buffer) throw new BadRequestError('Arquivo obrigatório');
  const data = await importService.importBuffer(req.file.buffer);
  if (!data.success) {
    return res.status(400).json({ success: false, message: data.error, data });
  }
  return ok(res, data);
});

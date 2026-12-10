import type { Request, Response } from 'express';
import { getPool } from '../config/database.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';
import { ok } from '../utils/response.js';

export const getHealth = asyncHandler(async (_req: Request, res: Response) => {
  let db: 'ok' | 'fail' | 'unavailable' = 'ok';
  try {
    const p = getPool();
    const [rows] = await p.query('SELECT 1 AS one');
    const r = rows as Array<{ one: number }>;
    if (!r?.[0] || Number(r[0].one) !== 1) db = 'fail';
  } catch {
    db = 'unavailable';
  }
  return ok(res, { status: 'ok', database: db });
});


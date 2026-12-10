import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { env } from '../config/env.js';
import * as userRepository from '../repositories/userRepository.js';
import * as refreshTokenRepository from '../repositories/refreshTokenRepository.js';
import { UnauthorizedError } from '../utils/errors.js';
import type { AuthUser, AppJwtPayload, UserRole } from '../types/auth.js';

function toAuthUser(row: userRepository.UserRow): AuthUser {
  return { id: row.id, email: row.email, nome: row.nome, role: row.role };
}

function ttlSeconds(raw: string): number {
  if (raw.endsWith('m')) return parseInt(raw, 10) * 60;
  if (raw.endsWith('h')) return parseInt(raw, 10) * 3600;
  if (raw.endsWith('d')) return parseInt(raw, 10) * 86400;
  return 900;
}

function signToken(payload: Omit<AppJwtPayload, 'type'>, type: 'access' | 'refresh') {
  const ttl = type === 'access' ? env.jwt.accessTtl : env.jwt.refreshTtl;
  return jwt.sign({ ...payload, type }, env.jwt.secret, {
    expiresIn: ttlSeconds(ttl),
  });
}

function parseRefreshExpiry(): Date {
  const raw = env.jwt.refreshTtl;
  const days = raw.endsWith('d') ? parseInt(raw, 10) : 7;
  const d = new Date();
  d.setDate(d.getDate() + (Number.isFinite(days) ? days : 7));
  return d;
}

export async function login(email: string, password: string) {
  const user = await userRepository.findByEmail(email.trim().toLowerCase());
  if (!user || !user.ativo) {
    throw new UnauthorizedError('Credenciais inválidas');
  }
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) throw new UnauthorizedError('Credenciais inválidas');

  const authUser = toAuthUser(user);
  const accessToken = signToken(
    { sub: user.id, email: user.email, role: user.role },
    'access'
  );
  const refreshToken = signToken(
    { sub: user.id, email: user.email, role: user.role },
    'refresh'
  );
  const hash = crypto.createHash('sha256').update(refreshToken).digest('hex');
  await refreshTokenRepository.insertToken(user.id, hash, parseRefreshExpiry());

  return { accessToken, refreshToken, user: authUser };
}

export async function refresh(refreshToken: string) {
  let decoded: AppJwtPayload;
  try {
    decoded = jwt.verify(refreshToken, env.jwt.secret) as unknown as AppJwtPayload;
  } catch {
    throw new UnauthorizedError('Refresh token inválido');
  }
  if (decoded.type !== 'refresh') {
    throw new UnauthorizedError('Token inválido');
  }
  const hash = crypto.createHash('sha256').update(refreshToken).digest('hex');
  const stored = await refreshTokenRepository.findByHash(hash);
  if (!stored || new Date(stored.expires_at) < new Date()) {
    throw new UnauthorizedError('Sessão expirada');
  }
  const user = await userRepository.findById(decoded.sub);
  if (!user || !user.ativo) throw new UnauthorizedError('Usuário inativo');

  const accessToken = signToken(
    { sub: user.id, email: user.email, role: user.role },
    'access'
  );
  return { accessToken, user: toAuthUser(user) };
}

export async function logout(refreshToken: string | undefined) {
  if (!refreshToken) return;
  const hash = crypto.createHash('sha256').update(refreshToken).digest('hex');
  await refreshTokenRepository.deleteByHash(hash);
}

export async function me(userId: number): Promise<AuthUser> {
  const user = await userRepository.findById(userId);
  if (!user || !user.ativo) throw new UnauthorizedError('Não autenticado');
  return toAuthUser(user);
}

export function verifyAccessToken(token: string): AppJwtPayload {
  const decoded = jwt.verify(token, env.jwt.secret) as unknown as AppJwtPayload;
  if (decoded.type !== 'access') throw new UnauthorizedError('Token inválido');
  return decoded;
}

export function roleAllowed(role: UserRole, allowed: UserRole[]): boolean {
  return allowed.includes(role);
}

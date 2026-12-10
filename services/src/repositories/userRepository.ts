import { query } from '../config/database.js';
import type { UserRole } from '../types/auth.js';

export interface UserRow {
  id: number;
  email: string;
  password_hash: string;
  nome: string;
  role: UserRole;
  ativo: number;
}

export async function findByEmail(email: string): Promise<UserRow | null> {
  const rows = await query<UserRow>(
    `SELECT id, email, password_hash, nome, role, ativo FROM users WHERE email = ? LIMIT 1`,
    [email]
  );
  return rows[0] ?? null;
}

export async function findById(id: number): Promise<UserRow | null> {
  const rows = await query<UserRow>(
    `SELECT id, email, password_hash, nome, role, ativo FROM users WHERE id = ? LIMIT 1`,
    [id]
  );
  return rows[0] ?? null;
}

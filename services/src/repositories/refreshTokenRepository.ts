import { query } from '../config/database.js';

export async function insertToken(
  userId: number,
  tokenHash: string,
  expiresAt: Date
): Promise<void> {
  await query(
    `INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)`,
    [userId, tokenHash, expiresAt]
  );
}

export async function findByHash(tokenHash: string) {
  const rows = await query<{
    id: number;
    user_id: number;
    expires_at: Date;
  }>(
    `SELECT id, user_id, expires_at FROM refresh_tokens WHERE token_hash = ? LIMIT 1`,
    [tokenHash]
  );
  return rows[0] ?? null;
}

export async function deleteByHash(tokenHash: string): Promise<void> {
  await query(`DELETE FROM refresh_tokens WHERE token_hash = ?`, [tokenHash]);
}

export async function deleteByUserId(userId: number): Promise<void> {
  await query(`DELETE FROM refresh_tokens WHERE user_id = ?`, [userId]);
}

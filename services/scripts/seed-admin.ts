import bcrypt from 'bcrypt';
import { config } from 'dotenv';
import { getPool } from '../src/config/database.js';

config();

async function main() {
  const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123', 10);
  const pool = getPool();
  await pool.query(
    `INSERT INTO users (email, password_hash, nome, role, ativo) VALUES (?, ?, ?, 'admin', 1)
     ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), nome = VALUES(nome), role = 'admin'`,
    [
      process.env.ADMIN_EMAIL || 'admin@hydrometric.local',
      hash,
      'Administrador HydroMetric',
    ]
  );
  console.log('Admin seed OK:', process.env.ADMIN_EMAIL || 'admin@hydrometric.local');
  await pool.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

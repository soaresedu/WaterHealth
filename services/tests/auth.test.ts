/**
 * Smoke test manual: execute com `npx tsx tests/auth.test.ts` após subir API e seed.
 */
const BASE = process.env.API_URL || 'http://localhost:3000';

async function main() {
  const login = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: process.env.ADMIN_EMAIL || 'admin@hydrometric.local',
      password: process.env.ADMIN_PASSWORD || 'Admin@123',
    }),
  });
  const body = await login.json();
  if (!body.success) {
    console.error('Login falhou', body);
    process.exit(1);
  }
  const token = body.data.accessToken;
  const me = await fetch(`${BASE}/api/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const meBody = await me.json();
  if (!meBody.success || meBody.data.role !== 'admin') {
    console.error('Me falhou', meBody);
    process.exit(1);
  }
  console.log('auth.test OK', meBody.data.email);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

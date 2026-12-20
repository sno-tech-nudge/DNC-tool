// DEV-ONLY seed. Creates the admin and juror 1 accounts, and loads organisations only if data/orgs.json
// exists. There is no sample data: with no file the tool starts empty. Passwords come from .env
// (SEED_PASSWORD, or the per-account overrides). Do not use this on a shared or real deployment.
import { PrismaClient } from '@prisma/client';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { hashPassword } from '../src/lib/auth/password';
import { importOrgs, type OrgInput } from './orgImport';

const prisma = new PrismaClient();

const PASSWORD = process.env.SEED_PASSWORD ?? 'dnc-dev-1234';

const USERS = [
  { name: 'Admin', email: 'gaurang.wadhawan@thenudge.org', role: 'ADMIN' },
  { name: 'Juror 1', email: 'gaurangwadhawan3@gmail.com', role: 'JURY' },
];

const OVERRIDES: Record<string, string> = {
  'gaurang.wadhawan@thenudge.org': 'SEED_PASSWORD_ADMIN',
  'gaurangwadhawan3@gmail.com': 'SEED_PASSWORD_JUROR1',
};

async function main() {
  for (const u of USERS) {
    // optional per-account override from .env, e.g. SEED_PASSWORD_ADMIN / SEED_PASSWORD_JUROR1
    const passwordHash = hashPassword(process.env[OVERRIDES[u.email] ?? ''] || PASSWORD);
    await prisma.user.upsert({ where: { email: u.email }, create: { ...u, passwordHash }, update: { name: u.name, role: u.role, passwordHash } });
  }

  const file = join(process.cwd(), 'data', 'orgs.json');
  if (!existsSync(file)) {
    console.log(`seeded ${USERS.length} users; no data/orgs.json, so no organisations were loaded`);
    return;
  }
  const orgs = JSON.parse(readFileSync(file, 'utf8')) as OrgInput[];
  await importOrgs(prisma, orgs);
  console.log(`seeded ${USERS.length} users and ${orgs.length} organisations from ${file}`);
}

main().finally(() => prisma.$disconnect());

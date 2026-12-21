// Runs on every Vercel build, right after the migrations. It does two things, both safe to repeat:
//
// 1. Organisations: adds each finalist in data/finalists.json whose key is not in the database yet (name and
//    sector only). An organisation that already exists is never touched, so anything loaded later with
//    `npm run db:import-orgs` (details, slots, M&E scores) is kept.
// 2. Accounts: on a database with no accounts at all it creates the starting admin and juror, so a first
//    deploy can be signed in to without running anything by hand. Once any account exists it does nothing:
//    it never resets a password, and it never brings back someone who was removed in settings. Passwords
//    come from SEED_PASSWORD_ADMIN and SEED_PASSWORD_JUROR1 (set them in the Vercel project's environment
//    variables); if they are missing it skips and the build carries on.
import { PrismaClient } from '@prisma/client';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { hashPassword } from '../src/lib/auth/password';

const STARTING_ACCOUNTS = [
  { name: 'Admin', email: 'gaurang.wadhawan@thenudge.org', role: 'ADMIN', passwordVar: 'SEED_PASSWORD_ADMIN' },
  { name: 'Juror 1', email: 'gaurangwadhawan3@gmail.com', role: 'JURY', passwordVar: 'SEED_PASSWORD_JUROR1' },
] as const;

const prisma = new PrismaClient();

interface Finalist {
  key: string;
  name: string;
  sector?: string;
}

async function addFinalists() {
  const file = join(process.cwd(), 'data', 'finalists.json');
  if (!existsSync(file)) return;
  const finalists = JSON.parse(readFileSync(file, 'utf8')) as Finalist[];
  const have = new Set((await prisma.org.findMany({ select: { key: true } })).map((o) => o.key));
  const missing = finalists.filter((f) => !have.has(f.key));
  for (const f of missing) await prisma.org.create({ data: { key: f.key, name: f.name, sector: f.sector ?? null } });
  console.log(`bootstrap: ${missing.length ? `added ${missing.map((f) => f.name).join(', ')}` : `all ${finalists.length} finalists already there`}`);
}

async function main() {
  await addFinalists();
  await addStartingAccounts();
}

async function addStartingAccounts() {
  const existing = await prisma.user.count();
  if (existing > 0) {
    console.log(`bootstrap: ${existing} account(s) already exist, nothing to do`);
    return;
  }
  const missing = STARTING_ACCOUNTS.filter((a) => !process.env[a.passwordVar]);
  if (missing.length) {
    console.warn(`bootstrap: no accounts yet, but ${missing.map((a) => a.passwordVar).join(' and ')} not set, so none were created`);
    return;
  }
  for (const a of STARTING_ACCOUNTS) {
    await prisma.user.create({
      data: { name: a.name, email: a.email, role: a.role, passwordHash: hashPassword(process.env[a.passwordVar]!) },
    });
  }
  console.log(`bootstrap: created the starting admin and juror (${STARTING_ACCOUNTS.length} accounts)`);
}

main()
  .catch((e) => {
    // a failure here must not hide the real cause, but it also must not leave a half-deployed build
    console.error('bootstrap failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

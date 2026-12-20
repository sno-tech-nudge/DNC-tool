// Runs on every Vercel build, right after the migrations. On a database with no accounts at all it creates
// the starting admin and juror, so a first deploy can be signed in to without running anything by hand.
// Once any account exists it does nothing: it never resets a password, and it never brings back someone
// who was removed in settings. Passwords come from SEED_PASSWORD_ADMIN and SEED_PASSWORD_JUROR1 (set them
// in the Vercel project's environment variables); if they are missing it skips and the build carries on.
import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/lib/auth/password';

const STARTING_ACCOUNTS = [
  { name: 'Admin', email: 'gaurang.wadhawan@thenudge.org', role: 'ADMIN', passwordVar: 'SEED_PASSWORD_ADMIN' },
  { name: 'Juror 1', email: 'gaurangwadhawan3@gmail.com', role: 'JURY', passwordVar: 'SEED_PASSWORD_JUROR1' },
] as const;

const prisma = new PrismaClient();

async function main() {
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

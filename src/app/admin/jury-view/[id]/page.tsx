import { requireRole } from '@/lib/auth/session';
import { JuryOrgView } from '@/app/jury/[id]/JuryOrgView';

export const dynamic = 'force-dynamic';

/** One organisation as jurors see it, for the admin. Scoring and notes are read-only. */
export default async function JuryViewOrg({ params }: { params: { id: string } }) {
  const user = await requireRole('ADMIN');
  return <JuryOrgView user={user} orgId={params.id} preview />;
}

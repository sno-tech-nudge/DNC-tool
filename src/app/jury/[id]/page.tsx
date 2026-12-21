import { requireRole } from '@/lib/auth/session';
import { JuryOrgView } from './JuryOrgView';

export const dynamic = 'force-dynamic';

export default async function JuryOrgPage({ params }: { params: { id: string } }) {
  const user = await requireRole('JURY');
  return <JuryOrgView user={user} orgId={params.id} />;
}

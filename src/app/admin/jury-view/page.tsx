import { requireRole } from '@/lib/auth/session';
import { listOrgsForJuror } from '@/lib/queries';
import { Shell } from '@/components/Shell';
import { PageBanner } from '@/components/ui';
import { JuryTable } from '@/app/jury/JuryTable';

export const dynamic = 'force-dynamic';

/** The jurors' organisation list, shown to the admin exactly as a juror with nothing scored yet sees it.
 *  Read-only: the rows open the preview pages, where scoring is switched off. */
export default async function JuryViewList() {
  const user = await requireRole('ADMIN');
  const orgs = await listOrgsForJuror(user.id);

  return (
    <Shell user={user}>
      <PageBanner eyebrow="Digital Naukri Challenge · jury view (preview)" title="organisations" />
      <div className="wrap">
        <p className="slot-note" role="status">preview: these are the screens jurors see, so you can check the layout and wording. scoring is switched off here, so nothing can be saved.</p>
        <JuryTable orgs={orgs} done={orgs.filter((o) => o.myTotal !== null).length} serverNow={new Date().toISOString()} base="/admin/jury-view" />
      </div>
    </Shell>
  );
}

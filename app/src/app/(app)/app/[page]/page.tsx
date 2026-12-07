'use client';
import { notFound, useParams, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { canAccess, PAGE_TITLE, type PageKey } from '@/lib/access';
import { PAGE_SPEC } from '@/lib/pages';
import { useSession } from '@/lib/session';
import { PageHeader } from '@/components/ui';
import { Dashboard } from '@/features/dashboard/Dashboard';
import { People } from '@/features/people/People';
import { Library } from '@/features/library/Library';
import { Models } from '@/features/models/Models';
import { Intel } from '@/features/intel/Intel';
import { Integrations } from '@/features/integrations/Integrations';

const FEATURES: Partial<Record<PageKey, () => React.ReactElement>> = {
  dashboard: () => <Dashboard />, people: () => <People />, library: () => <Library />, models: () => <Models />, integrations: () => <Integrations />, intel: () => <Intel />,
};

export default function AppPage() {
  const { page } = useParams<{ page: string }>();
  const { session } = useSession();
  const router = useRouter();
  const key = page as PageKey;
  const known = key in PAGE_TITLE;
  const allowed = !!session && known && canAccess(session.persona, key);

  useEffect(() => {
    if (session?.persona === 'Super admin') router.replace('/app/super');
    else if (session && known && !allowed) router.replace('/app/dashboard');
  }, [session, known, allowed, router]);

  if (!known) notFound();
  if (!allowed) return null;
  const Feature = FEATURES[key];
  if (Feature) return Feature();

  const spec = PAGE_SPEC[key];
  return (
    <>
      <PageHeader title={PAGE_TITLE[key]} blurb={spec.blurb} />
      <div className="cx-card" style={{ height: 'auto' }}>
        <h3>Port pending</h3>
        <p style={{ margin: 0, color: 'var(--cx-muted)', fontSize: 14 }}>
          PRD {spec.prd} · API <code>{spec.api}</code>. See <code>docs/PORTING.md</code> for the source section in
          <code> design/prototype/Candexa App.dc.html</code>.
        </p>
      </div>
    </>
  );
}

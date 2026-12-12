'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState } from 'react';
import { messageFor, post, setCsrf } from '@/lib/api';
import { useSession } from '@/lib/session';

function Verify() {
  const q = useSearchParams(); const router = useRouter(); const { reload } = useSession();
  const [error, setError] = useState(''); const ran = useRef(false);
  useEffect(() => {
    if (ran.current) return; ran.current = true; // the token is single-use: never verify twice (React strict mode)
    const token = q.get('token');
    if (!token) { setError('This sign-in link is incomplete. Request a new one.'); return; }
    post<{ csrf: string }>('/v1/auth/verify', { token })
      .then(async (r) => { setCsrf(r.csrf); const s = await reload(); router.replace(s?.home ?? '/app/dashboard'); })
      .catch((e) => setError(messageFor(e)));
  }, [q, reload, router]);
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24 }}>
      <div style={{ maxWidth: 420, textAlign: 'center' }}>
        {error ? (<><h1>That link did not work</h1><p style={{ color: 'var(--cx-muted)' }}>{error} Links work once and expire after 15 minutes.</p><a className="cx-btn" href="/sign-in">Back to sign in</a></>)
          : (<><h1>Signing you in…</h1><p style={{ color: 'var(--cx-muted)' }}>One moment.</p></>)}
      </div>
    </main>
  );
}
export default function Page() { return <Suspense><Verify /></Suspense>; }

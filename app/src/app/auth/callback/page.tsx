'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { setCsrf } from '@/lib/api';
import { useSession } from '@/lib/session';

/** Google/Microsoft sign-in lands here. The API puts the CSRF token in the URL fragment so it is never sent to a server or logged. */
export default function Callback() {
  const router = useRouter(); const { reload } = useSession(); const ran = useRef(false);
  useEffect(() => {
    if (ran.current) return; ran.current = true;
    const csrf = new URLSearchParams(window.location.hash.slice(1)).get('csrf');
    history.replaceState(null, '', window.location.pathname);
    if (csrf) setCsrf(csrf);
    void reload().then((s) => router.replace(s?.home ?? '/sign-in'));
  }, [reload, router]);
  return <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}><p>Signing you in…</p></main>;
}

'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { CountrySelect } from '@/components/CountrySelect';
import { liveApi, messageFor, post } from '@/lib/api';

// Candexa Open: practise for a job. Sign-up + sign-in for open candidates (design: "Open · Sign in").
// Country is required here: it tells us where people are coming from.
function Form() {
  const router = useRouter();
  const [email, setEmail] = useState(useSearchParams().get('email') ?? '');
  const [country, setCountry] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<{ devLink?: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!country) return setError('Choose your country.');
    if (!liveApi) return router.push('/open');
    setBusy(true);
    try { setSent(await post<{ devLink?: string }>('/v1/auth/magic-link', { email: email.trim().toLowerCase(), country })); } catch (err) { setError(messageFor(err)); } finally { setBusy(false); }
  }
  return (
    <main style={{ maxWidth: 420, margin: '0 auto', padding: '64px 24px' }}>
      <form onSubmit={submit} style={{ display: 'grid', gap: 16 }}>
        <img src="/assets/candexa-logo.png" alt="Candexa Open" style={{ height: 26, width: 'auto', justifySelf: 'start' }} />
        <h1 style={{ margin: 0 }}>Practise for a job</h1>
        <p style={{ margin: 0, color: 'var(--cx-muted)' }}>Personal email addresses sign in to Candexa Open.</p>
        <label style={{ display: 'grid', gap: 6, fontSize: 14, fontWeight: 500 }}>Email
          <input className="cx-input" type="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }} required />
        </label>
        <CountrySelect value={country} onChange={(c) => { setCountry(c); setError(''); }} />
        {error && <p role="alert" style={{ margin: 0, color: 'var(--cx-bad)', fontSize: 14 }}>{error}</p>}
        {sent ? (
          <div role="status" style={{ background: 'var(--cx-ok-bg)', borderRadius: 12, padding: 16, fontSize: 14, lineHeight: 1.5 }}>
            <strong>Check your email.</strong> If this address can sign in, a one-time link is on its way. It expires in 15 minutes.
            {sent.devLink && <p style={{ margin: '8px 0 0' }}>Dev link: <a href={sent.devLink}>open</a></p>}
          </div>
        ) : <button className="cx-btn" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Continue'}</button>}
        <p style={{ fontSize: 13, color: 'var(--cx-muted)', margin: 0 }}>We use your country to understand where Candexa Open is used. It is never shown on your public profile.</p>
      </form>
    </main>
  );
}
export default function OpenSignIn() { return <Suspense><Form /></Suspense>; }

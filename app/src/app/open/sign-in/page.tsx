'use client';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

// Candexa Open: practise for a job. Sign-up + sign-in for open candidates (design: "Open · Sign in").
function Form() {
  const email = useSearchParams().get('email') ?? '';
  return (
    <main style={{ maxWidth: 420, margin: '0 auto', padding: '64px 24px', display: 'grid', gap: 16 }}>
      <img src="/assets/candexa-logo.png" alt="Candexa Open" style={{ height: 26, width: 'auto', justifySelf: 'start' }} />
      <h1 style={{ margin: 0 }}>Practise for a job</h1>
      <p style={{ margin: 0, color: 'var(--cx-muted)' }}>Personal email addresses sign in to Candexa Open.</p>
      <input className="cx-input" type="email" defaultValue={email} aria-label="Email" />
      <button className="cx-btn" type="button">Continue</button>
    </main>
  );
}
export default function OpenSignIn() { return <Suspense><Form /></Suspense>; }

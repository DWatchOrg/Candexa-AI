'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { routeEmail } from '@/lib/routing';
import { useSession } from '@/lib/session';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();
  const { signIn } = useSession();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = routeEmail(email);
    if (r.kind === 'refused') return setError(r.reason);
    if (r.kind === 'open') return router.push(r.home);
    signIn({ email: email.trim().toLowerCase(), persona: r.persona, org: r.persona === 'Super admin' ? 'Candexa' : 'Northwind Labs', name: email.split('@')[0] });
    router.push(r.home);
  }

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,420px),1fr))' }}>
      <section style={{ position: 'relative', overflow: 'hidden', padding: 'clamp(32px,5vw,64px)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 48, minHeight: 420, borderRight: '1px solid var(--cx-line)' }}>
        <div style={{ position: 'absolute', right: '-20%', bottom: '-30%', width: '90%', aspectRatio: '1', borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(255,130,51,.14), rgba(255,130,51,0))', pointerEvents: 'none' }} />
        <img src="/assets/candexa-logo.png" alt="Candexa" style={{ position: 'relative', height: 26, width: 'auto', alignSelf: 'flex-start' }} />
        <div style={{ position: 'relative', maxWidth: 520, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <h1 style={{ margin: 0, fontSize: 'clamp(34px,4vw,52px)', lineHeight: 1.05, letterSpacing: '-0.02em', textWrap: 'balance' }}>See who can really work with AI. Then help everyone get there.</h1>
          <p style={{ margin: 0, fontSize: 17, lineHeight: 1.55, color: 'var(--cx-ink-2)' }}>Give your team a real piece of their own work to do with AI, and see who stays in charge of the result. Then give everyone a clear next step to get better.</p>
        </div>
        <p style={{ position: 'relative', margin: 0, fontSize: 13, color: 'var(--cx-muted)' }}>SOC 2 in progress · Data stays in your region · Keys are write-only</p>
      </section>
      <section style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 24px' }}>
        <form onSubmit={submit} style={{ width: '100%', maxWidth: 400, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h2 style={{ margin: 0, fontSize: 32 }}>Sign in</h2>
          <label style={{ display: 'grid', gap: 6, fontSize: 14, fontWeight: 500 }}>Work email
            <input className="cx-input" type="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }} placeholder="you@company.com" required />
          </label>
          {error && <p role="alert" style={{ margin: 0, color: 'var(--cx-bad)', fontSize: 14 }}>{error}</p>}
          <button className="cx-btn" type="submit">Continue</button>
          <p style={{ fontSize: 13, color: 'var(--cx-muted)', margin: 0 }}>Prototype sign-in: no password. See design/prototype/Candexa Test Accounts.md.</p>
        </form>
      </section>
    </div>
  );
}

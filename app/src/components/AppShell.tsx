'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { navFor, PAGE_TITLE, type PageKey } from '@/lib/access';
import { useSession } from '@/lib/session';
import { NotificationBell } from './NotificationBell';

export function AppShell({ children }: { children: React.ReactNode }) {
  const { session, ready, signOut } = useSession();
  const router = useRouter();
  const path = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [assistant, setAssistant] = useState(false);

  useEffect(() => { if (ready && !session) router.replace('/sign-in'); }, [ready, session, router]);
  if (!ready || !session) return null;

  const items = session.persona === 'Super admin' ? [] : navFor(session.persona);
  const key = path.split('/')[2] as PageKey | undefined;
  const title = session.persona === 'Super admin' ? 'Usage' : (key && PAGE_TITLE[key]) || 'Candexa';

  return (
    <div className="cx-shell">
      <aside className="cx-shell__side" data-collapsed={collapsed} aria-label="Primary">
        <img src="/assets/candexa-logo-light.png" alt="Candexa" style={{ height: 22, width: 'auto', alignSelf: 'flex-start', margin: '6px 8px 16px' }} />
        {items.map(([k, label]) => (
          <Link key={k} href={`/app/${k}`} className="cx-nav" aria-current={key === k ? 'page' : undefined} title={label}>
            <span aria-hidden style={{ width: 8, height: 8, borderRadius: 4, background: 'currentColor', opacity: .7 }} />
            {!collapsed && <span className="cx-ellipsis">{label}</span>}
          </Link>
        ))}
        <button className="cx-nav" style={{ marginTop: 'auto', background: 'none', border: 0, cursor: 'pointer' }} onClick={() => setCollapsed((c) => !c)}>
          {collapsed ? '»' : '« Collapse'}
        </button>
      </aside>
      <div className="cx-shell__main">
        <header className="cx-shell__top">
          <strong className="cx-ellipsis" style={{ fontFamily: 'var(--cx-sans)' }}>{title}</strong>
          <span style={{ marginLeft: 'auto', fontSize: 13, color: '#BBAFA8' }} className="cx-ellipsis">{session.org} · {session.persona}</span>
          <NotificationBell />
          <button className="cx-btn cx-btn--ghost" style={{ color: '#EFE6DF', padding: '6px 14px' }} onClick={() => setAssistant((a) => !a)}>Candexa assistant</button>
          <button className="cx-btn cx-btn--ghost" style={{ color: '#EFE6DF', padding: '6px 14px' }} onClick={() => { void signOut().then(() => router.replace('/sign-in')); }}>Sign out</button>
        </header>
        <div style={{ display: 'grid', gridTemplateColumns: assistant ? '1fr 340px' : '1fr', minHeight: 0 }}>
          <main className="cx-shell__panel">{children}</main>
          {assistant && (
            <aside style={{ background: '#fff', color: 'var(--cx-ink)', padding: 20, borderLeft: '1px solid var(--cx-line)' }} aria-label="Candexa assistant">
              <h3 style={{ marginTop: 0 }}>Candexa assistant</h3>
              <p style={{ color: 'var(--cx-muted)', fontSize: 14 }}>Page-aware suggestions and guided tour. Asks before making changes. Wired to <code>POST /v1/assistant/messages</code> in phase 3.</p>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}

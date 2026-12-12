'use client';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { get, liveApi, post } from '@/lib/api';
import type { NotificationList } from '@/lib/models';

/** In-app notifications. Empty for a new account. Polls on load, on focus and every minute; never blocks the page. */
export function NotificationBell() {
  const [data, setData] = useState<NotificationList>({ unread: 0, items: [] });
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const load = useCallback(() => { if (liveApi) get<NotificationList>('/v1/notifications').then(setData).catch(() => undefined); }, []);
  useEffect(() => { load(); const t = setInterval(load, 60000); window.addEventListener('focus', load); return () => { clearInterval(t); window.removeEventListener('focus', load); }; }, [load]);
  useEffect(() => { if (!open) return; const h = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); }; document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h); }, [open]);
  if (!liveApi) return null;
  const readAll = () => { setData((d) => ({ unread: 0, items: d.items.map((i) => ({ ...i, readAt: i.readAt ?? new Date().toISOString() })) })); void post('/v1/notifications/read-all').catch(load); };
  return (
    <div ref={box} style={{ position: 'relative' }}>
      <button className="cx-btn cx-btn--ghost" style={{ color: '#EFE6DF', padding: '6px 14px' }} aria-haspopup="true" aria-expanded={open} aria-label={`Notifications${data.unread ? `, ${data.unread} unread` : ''}`} onClick={() => setOpen((o) => !o)}>
        Notifications{data.unread > 0 && <span style={{ marginLeft: 8, background: 'var(--cx-glow)', color: '#20191d', borderRadius: 999, padding: '0 7px', fontSize: 12, fontWeight: 700 }}>{data.unread}</span>}
      </button>
      {open && (
        <div role="menu" style={{ position: 'absolute', right: 0, top: 'calc(100% + 8px)', width: 340, maxHeight: 420, overflow: 'auto', background: '#fff', color: 'var(--cx-ink)', border: '1px solid var(--cx-line)', borderRadius: 14, boxShadow: '0 12px 32px rgba(32,25,29,.18)', zIndex: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid var(--cx-line)' }}>
            <strong style={{ fontSize: 14 }}>Notifications</strong>
            {data.unread > 0 && <button onClick={readAll} style={{ background: 'none', border: 0, color: 'var(--cx-accent)', cursor: 'pointer', fontSize: 13 }}>Mark all read</button>}
          </div>
          {data.items.length === 0 ? <p style={{ margin: 0, padding: 20, fontSize: 14, color: 'var(--cx-muted)' }}>You are all caught up. Reviews, results and reminders will show up here.</p>
            : data.items.map((n) => {
              const inner = (<><div style={{ fontSize: 14, fontWeight: n.readAt ? 400 : 600 }}>{n.title}</div>{n.body && <div style={{ fontSize: 13, color: 'var(--cx-muted)', marginTop: 2 }}>{n.body}</div>}</>);
              const st = { display: 'block', padding: '12px 16px', borderBottom: '1px solid var(--cx-line)', textDecoration: 'none', color: 'inherit', background: n.readAt ? '#fff' : 'var(--cx-tint)' } as const;
              return n.link ? <Link key={n.id} href={n.link} style={st} onClick={() => { setOpen(false); void post(`/v1/notifications/${n.id}/read`).then(load).catch(() => undefined); }}>{inner}</Link> : <div key={n.id} style={st}>{inner}</div>;
            })}
        </div>
      )}
    </div>
  );
}

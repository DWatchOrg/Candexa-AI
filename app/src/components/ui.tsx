import Link from 'next/link';

export function Kpi({ label, value, delta, href }: { label: string; value: string; delta?: string; href?: string }) {
  const body = (
    <div className="cx-card" style={{ justifyContent: 'space-between' }}>
      <h3 className="cx-ellipsis" title={label}>{label}</h3>
      <div style={{ fontFamily: 'var(--cx-serif)', fontSize: 34, fontWeight: 700 }} className="cx-ellipsis">{value}</div>
      {delta && <div className="cx-ellipsis" style={{ fontSize: 13, color: 'var(--cx-ok)' }} title={delta}>{delta}</div>}
    </div>
  );
  return href ? <Link href={href} style={{ color: 'inherit', textDecoration: 'none', display: 'block', height: '100%' }}>{body}</Link> : body;
}

export function Panel({ title, href, children }: { title: string; href?: string; children: React.ReactNode }) {
  return (
    <section className="cx-card" aria-label={title}>
      <h3>{title}</h3>
      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>{children}</div>
      {href && <Link className="cx-link" href={href}>View all →</Link>}
    </section>
  );
}

export function PageHeader({ title, blurb }: { title: string; blurb?: string }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <h1 style={{ margin: 0, fontSize: 32 }}>{title}</h1>
      {blurb && <p style={{ margin: '8px 0 0', color: 'var(--cx-muted)', maxWidth: 680 }}>{blurb}</p>}
    </div>
  );
}

export function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div style={{ overflow: 'auto', background: '#fff', border: '1px solid var(--cx-line)', borderRadius: 16 }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
        <thead><tr>{head.map((h) => <th key={h} scope="col" style={{ textAlign: 'left', padding: '12px 16px', fontSize: 12, color: 'var(--cx-muted)', fontWeight: 600, borderBottom: '1px solid var(--cx-line)', whiteSpace: 'nowrap' }}>{h}</th>)}</tr></thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
export const td: React.CSSProperties = { padding: '12px 16px', borderBottom: '1px solid var(--cx-line)', maxWidth: 360, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };

export function Chip({ children, tone = 'neutral' }: { children: React.ReactNode; tone?: 'neutral' | 'ok' | 'warn' | 'accent' }) {
  const c = { neutral: ['#F7F1EC', 'var(--cx-ink-2)'], ok: ['var(--cx-ok-bg)', 'var(--cx-ok)'], warn: ['#FFF1E6', 'var(--cx-warn)'], accent: ['var(--cx-tint)', 'var(--cx-accent)'] }[tone];
  return <span style={{ display: 'inline-block', padding: '2px 10px', borderRadius: 999, fontSize: 12, fontWeight: 500, background: c[0], color: c[1], whiteSpace: 'nowrap' }}>{children}</span>;
}

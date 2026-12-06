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

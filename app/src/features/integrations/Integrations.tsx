'use client';
import { useState } from 'react';
import { INTEGRATIONS } from '@/lib/fixtures/library';
import { Chip, PageHeader } from '@/components/ui';

export function Integrations() {
  const [sel, setSel] = useState<string | null>(null);
  const cur = INTEGRATIONS.find((i) => i[0] === sel);
  return (
    <>
      <PageHeader title="Integrations" blurb="Every source is free to build against. Candexa never pays for or resells inference." />
      <div className="cx-grid">
        {INTEGRATIONS.map(([name, how, when]) => (
          <button key={name} className="cx-card" style={{ textAlign: 'left', cursor: 'pointer', height: 'auto' }} onClick={() => setSel(name)} aria-pressed={sel === name}>
            <h3 className="cx-ellipsis" title={name}>{name}</h3>
            <span style={{ fontSize: 13, color: 'var(--cx-muted)' }}>{how}</span>
            <Chip tone={when === 'Day 1' ? 'ok' : 'neutral'}>{when}</Chip>
          </button>
        ))}
      </div>
      {cur && (
        <aside className="cx-card" style={{ height: 'auto', marginTop: 24 }} aria-label={`${cur[0]} details`}>
          <h3>{cur[0]}</h3><p style={{ margin: 0 }}>{cur[1]}</p>
          <div style={{ display: 'flex', gap: 8 }}><button className="cx-btn" disabled title="Wired to POST /v1/integrations/:id/test">Test connection</button><button className="cx-btn cx-btn--ghost" onClick={() => setSel(null)}>Close</button></div>
        </aside>
      )}
      <h2 style={{ fontSize: 22, marginTop: 32 }}>API &amp; webhooks</h2>
      <p style={{ color: 'var(--cx-muted)' }}>Scoped API keys with revoke, webhook endpoints, signed delivery log with retry. Endpoints: <code>/v1/api-keys</code>, <code>/v1/webhooks</code>, <code>/v1/webhook-deliveries</code> (see Swagger at <code>/docs</code>).</p>
    </>
  );
}

'use client';
import { useState } from 'react';
import { ATTENTION, DISTRIBUTION, KPIS, LEVELS } from '@/lib/mock';
import { Kpi, Panel, PageHeader } from '@/components/ui';
import { useSession } from '@/lib/session';

export function Dashboard() {
  const { session } = useSession();
  const [sample, setSample] = useState(true);
  const employee = session?.persona === 'Employee';
  const max = Math.max(...DISTRIBUTION);
  return (
    <>
      <PageHeader title={employee ? 'Your dashboard' : 'Dashboard'} blurb={employee ? 'Assigned work, your seat quota and where you stand.' : 'How your organisation works with AI, and who needs a next step.'} />
      <label style={{ display: 'inline-flex', gap: 8, fontSize: 14, marginBottom: 16 }}>
        <input type="checkbox" checked={sample} onChange={(e) => setSample(e.target.checked)} /> Show sample data
      </label>
      <div className="cx-grid cx-grid--kpi" style={{ marginBottom: 16 }}>
        {KPIS.map((k) => <Kpi key={k.label} {...k} />)}
      </div>
      <div className="cx-grid cx-grid--panel">
        <Panel title="Level distribution" href="/app/reports">
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, height: '100%', paddingBottom: 8 }}>
            {LEVELS.map((l, i) => (
              <div key={l.name} style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '100%', gap: 6, minWidth: 0 }}>
                <div style={{ height: `${(DISTRIBUTION[i] / max) * 80}%`, background: 'var(--cx-glow)', borderRadius: 8 }} title={`${DISTRIBUTION[i]}%`} />
                <span className="cx-ellipsis" style={{ fontSize: 12, textAlign: 'center' }} title={l.name}>{l.name}</span>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="People needing attention" href="/app/people">
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 10 }}>
            {ATTENTION.map((a) => (
              <li key={a.name} style={{ display: 'grid' }}>
                <strong className="cx-ellipsis" title={a.name} style={{ fontSize: 14 }}>{a.name}</strong>
                <span className="cx-ellipsis" title={a.note} style={{ fontSize: 13, color: 'var(--cx-muted)' }}>{a.note}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}

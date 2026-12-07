'use client';
import { useState } from 'react';
import { Chip, Kpi, PageHeader, Table, td } from '@/components/ui';

// Data ported from the prototype (intelKpis, intelDepts, intelImports, intelConsentOpts, intelProv).
const KPIS = [['AI tools in use', '5', '1 not approved'], ['Processes mapped', '6', 'across 4 workspaces'], ['Weekly active people', '72%', 'of 120 invited'], ['Prompts per person', '41', 'each week'], ['Cost per useful output', '$0.06', '8% lower than last month'], ['Time saved', '18%', 'estimated, against the pre-AI baseline']];
const DEPTS = [['Finance', 84, 52, 'Invoice and contract checks', '$1,240'], ['Operations', 76, 44, 'Weekly digests', '$980'], ['Sales', 61, 33, 'Account research', '$1,610'], ['Platform Engineering', 91, 88, 'Code review', '$990']] as const;
const IMPORTS = [['14 Oct 2026', 'ChatGPT Enterprise', 'September · 96 people'], ['2 Oct 2026', 'Claude for Work', 'September · 41 people']];
const CONSENT = [['aggregate', 'Workspace totals only', "Nobody sees one person's usage. The best place to start."], ['person', 'Per person', 'Each person sees their own. Leads see their team, never what anyone typed.']] as const;
const PROVIDERS = [['ChatGPT Enterprise', 'Workspace settings → Analytics → User activity → Export'], ['Claude for Work', 'Admin settings → Usage → Download CSV'], ['Microsoft 365 Copilot', 'Admin centre → Reports → Usage → Copilot → Export']];

export function Intel() {
  const [consent, setConsent] = useState<'aggregate' | 'person'>('aggregate');
  const [saved, setSaved] = useState(false);
  return (
    <>
      <PageHeader title="Workspace Intelligence" blurb="Where AI is actually used, from data you already have. No usage ever triggers a paid model call." />
      <div className="cx-grid cx-grid--kpi" style={{ marginBottom: 24 }}>{KPIS.map(([label, value, delta]) => <Kpi key={label} label={label} value={value} delta={delta} />)}</div>
      <h2 style={{ fontSize: 22 }}>By department</h2>
      <Table head={['Department', 'Weekly active', 'Mapped processes', 'Top use', 'Spend']}>
        {DEPTS.map(([d, a, p, u, sp]) => <tr key={d}><td style={td}><strong>{d}</strong></td><td style={td}>{a}%</td><td style={td}>{p}</td><td style={td}>{u}</td><td style={td}>{sp}</td></tr>)}
      </Table>
      <h2 style={{ fontSize: 22, marginTop: 32 }}>Employee consent</h2>
      <fieldset style={{ border: 0, padding: 0, display: 'grid', gap: 12, maxWidth: 560 }}>
        <legend className="sr-only" style={{ position: 'absolute', left: -9999 }}>Consent level</legend>
        {CONSENT.map(([k, l, d]) => (
          <label key={k} className="cx-card" style={{ height: 'auto', cursor: 'pointer', borderColor: consent === k ? 'var(--cx-accent)' : undefined, background: consent === k ? '#FFF8F2' : undefined }}>
            <span><input type="radio" name="consent" checked={consent === k} onChange={() => { setConsent(k); setSaved(false); }} /> <strong>{l}</strong></span>
            <span style={{ fontSize: 14, color: 'var(--cx-muted)' }}>{d}</span>
          </label>
        ))}
        <button type="button" className="cx-btn" style={{ justifySelf: 'start' }} onClick={() => setSaved(true)}>Save consent settings</button>
        {saved && <span role="status" style={{ fontSize: 14, color: 'var(--cx-ok)' }}>Saved (local only until PUT /v1/consent exists).</span>}
      </fieldset>
      <h2 style={{ fontSize: 22, marginTop: 32 }}>Upload a provider usage export</h2>
      <Table head={['Provider', 'Where to export']}>{PROVIDERS.map(([n, path]) => <tr key={n}><td style={td}><strong>{n}</strong></td><td style={td} title={path}>{path}</td></tr>)}</Table>
      <h3 style={{ fontFamily: 'var(--cx-sans)', marginTop: 24 }}>Imports</h3>
      <Table head={['Date', 'Source', 'Covers', 'Status']}>{IMPORTS.map(([d, s, w]) => <tr key={d}><td style={td}>{d}</td><td style={td}>{s}</td><td style={td}>{w}</td><td style={td}><Chip tone="ok">Imported</Chip></td></tr>)}</Table>
    </>
  );
}

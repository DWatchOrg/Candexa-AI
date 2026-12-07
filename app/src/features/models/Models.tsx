'use client';
import { useState } from 'react';
import { BENCHMARK, MODEL_NAMES } from '@/lib/fixtures/library';
import { Chip, PageHeader, Table, td } from '@/components/ui';

const KEYS = [
  { provider: 'OpenAI', label: 'GPT · Operations', last4: '4f2a', cap: 1500, spend: 1230, status: 'Healthy', latency: 820 },
  { provider: 'Anthropic', label: 'Claude · Finance', last4: '91bc', cap: 2000, spend: 1410, status: 'Healthy', latency: 640 },
  { provider: 'Gemini', label: 'Gemini · Sales', last4: '07de', cap: 800, spend: 310, status: 'Retrying', latency: 1100 },
];

function recommend(scores: readonly (readonly number[])[]) {
  const top = Math.max(...scores.map((s) => s[0]));
  let ri = scores.findIndex((s) => s[0] === top);
  scores.forEach((s, i) => { if (s[0] >= top - 3 && s[1] < scores[ri][1] * 0.6) ri = i; }); // prototype rule: within 3 pts and <60% cost wins
  const fb = scores.map((s, i) => [s[0], i] as const).filter(([, i]) => i !== ri).sort((a, b) => b[0] - a[0])[0][1];
  return { ri, fb };
}

export function Models() {
  const [rotated, setRotated] = useState<string | null>(null);
  const routes = BENCHMARK.map((b) => { const { ri, fb } = recommend(b.scores); return { task: b.task, recommended: MODEL_NAMES[ri], fallback: MODEL_NAMES[fb], note: b.note }; });
  function exportRouting() {
    const body = { generated: new Date().toISOString().slice(0, 10), note: 'Recommendations only. Candexa does not switch models.', routes: routes.map((r) => ({ task: r.task, recommended: r.recommended, fallback: r.fallback, evidence: r.note })) };
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(body, null, 2)], { type: 'application/json' })); a.download = 'candexa-routing.json'; a.click();
  }
  return (
    <>
      <PageHeader title="Models" blurb="Your own keys. Keys are write-only: only the last four characters are ever shown. Candexa recommends a model per task and never switches it for you." />
      <Table head={['Key', 'Provider', 'Status', 'Latency', 'Spend vs cap', '']}>
        {KEYS.map((k) => (
          <tr key={k.label}>
            <td style={td}><strong>{k.label}</strong> <code>••••{k.last4}</code></td><td style={td}>{k.provider}</td>
            <td style={td}><Chip tone={k.status === 'Healthy' ? 'ok' : 'warn'}>{k.status}</Chip></td><td style={td}>{k.latency} ms</td>
            <td style={td}><div style={{ width: 160, height: 8, background: '#F1E8E1', borderRadius: 4 }} role="progressbar" aria-valuenow={Math.round((k.spend / k.cap) * 100)} aria-valuemin={0} aria-valuemax={100}><div style={{ width: `${Math.min(100, (k.spend / k.cap) * 100)}%`, height: '100%', background: k.spend / k.cap > 0.8 ? 'var(--cx-warn)' : 'var(--cx-glow)', borderRadius: 4 }} /></div> ${k.spend} / ${k.cap}</td>
            <td style={td}><button className="cx-btn cx-btn--ghost" style={{ padding: '4px 12px' }} onClick={() => setRotated(k.label)}>Rotate</button></td>
          </tr>
        ))}
      </Table>
      {rotated && <p role="status" style={{ fontSize: 14 }}>Rotate “{rotated}”: paste the new key. It is validated with a 1-token call, then the old key is removed. (Wired to <code>POST /v1/model-connections/:id/rotate</code>.)</p>}
      <h2 style={{ fontSize: 22, marginTop: 32 }}>Model benchmark</h2>
      <p style={{ color: 'var(--cx-muted)', marginTop: 0 }}>Score, cost per run and latency for every connected model, per kind of work.</p>
      <Table head={['Task', ...MODEL_NAMES.map((m) => `${m} (score · $/run · s)`), 'Recommended', 'Fallback']}>
        {BENCHMARK.map((b, i) => (
          <tr key={b.task}>
            <td style={td} title={b.note}><strong>{b.task}</strong></td>
            {b.scores.map((s, j) => <td key={j} style={td}>{s[0]} · ${s[1].toFixed(3)} · {s[2]}</td>)}
            <td style={td}><Chip tone="ok">{routes[i].recommended}</Chip></td><td style={td}>{routes[i].fallback}</td>
          </tr>
        ))}
      </Table>
      <button className="cx-btn" style={{ marginTop: 16 }} onClick={exportRouting}>Download routing JSON</button>
    </>
  );
}

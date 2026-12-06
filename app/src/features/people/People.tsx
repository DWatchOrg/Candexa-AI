'use client';
import { useMemo, useState } from 'react';
import { PEOPLE } from '@/lib/fixtures/people';
import { levelOf } from '@/lib/mock';
import { Chip, PageHeader, Table, td } from '@/components/ui';

const WS = ['All workspaces', ...Array.from(new Set(PEOPLE.map((p) => p.ws)))];

export function People() {
  const [ws, setWs] = useState(WS[0]);
  const [q, setQ] = useState('');
  const [type, setType] = useState<'All' | 'Team' | 'Candidate'>('All');
  const rows = useMemo(() => PEOPLE.filter((p) => (ws === WS[0] || p.ws === ws) && (type === 'All' || p.type === type) && p.name.toLowerCase().includes(q.trim().toLowerCase())), [ws, q, type]);
  return (
    <>
      <PageHeader title="Organisation" blurb="Directory, workspaces and roles. Candidates appear here only while a campaign is open." />
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <input className="cx-input" style={{ maxWidth: 280 }} placeholder="Search people" aria-label="Search people" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="cx-input" style={{ maxWidth: 220 }} aria-label="Workspace" value={ws} onChange={(e) => setWs(e.target.value)}>{WS.map((w) => <option key={w}>{w}</option>)}</select>
        <select className="cx-input" style={{ maxWidth: 160 }} aria-label="Type" value={type} onChange={(e) => setType(e.target.value as typeof type)}>{['All', 'Team', 'Candidate'].map((w) => <option key={w}>{w}</option>)}</select>
      </div>
      <Table head={['Name', 'Title', 'Workspace', 'Level', 'AI score', 'Simulations', 'Last active', 'Role']}>
        {rows.map((p) => (
          <tr key={p.id}>
            <td style={td} title={p.name}><strong>{p.name}</strong></td>
            <td style={td} title={p.title}>{p.title}</td>
            <td style={td}>{p.ws}</td>
            <td style={td}><Chip tone="accent">{levelOf(p.ai).name}</Chip></td>
            <td style={td}>{p.ai}</td><td style={td}>{p.sims}</td><td style={td}>{p.last}</td>
            <td style={td}><Chip tone={p.type === 'Candidate' ? 'warn' : 'neutral'}>{p.role}</Chip></td>
          </tr>
        ))}
        {rows.length === 0 && <tr><td style={td} colSpan={8}>No one matches.</td></tr>}
      </Table>
    </>
  );
}

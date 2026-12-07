'use client';
import { useState } from 'react';
import { MISSIONS } from '@/lib/fixtures/missions';
import { BUNDLES } from '@/lib/fixtures/library';
import { DIMENSIONS } from '@/lib/mock';
import { Chip, PageHeader } from '@/components/ui';

const TIERS = ['All', ...Array.from(new Set(MISSIONS.map((m) => m.tier)))];

export function Library() {
  const [tier, setTier] = useState('All');
  const list = MISSIONS.filter((m) => tier === 'All' || m.tier === tier);
  const baseline = MISSIONS.filter((m) => m.tier === 'Baseline');
  return (
    <>
      <PageHeader title="Simulations" blurb="Measure skill on real work. Start with the AI Baseline, then go deeper by tier." />
      <section className="cx-card" style={{ height: 'auto', marginBottom: 24, background: 'var(--cx-tint)' }}>
        <h3>AI Baseline</h3>
        <p style={{ margin: 0, color: 'var(--cx-ink-2)' }}>{baseline.length} short missions, about {baseline.reduce((a, m) => a + m.minutes, 0)} minutes. Mandatory for everyone.</p>
        <a className="cx-btn" style={{ alignSelf: 'flex-start' }} href="/app/setup">New simulation</a>
      </section>
      <h2 style={{ fontSize: 22 }}>Ready-made bundles</h2>
      <div className="cx-grid" style={{ marginBottom: 32 }}>
        {BUNDLES.map((b) => (
          <article key={b.name} className="cx-card" style={{ height: 'auto' }}>
            <h3>{b.name} <Chip>{b.time}</Chip></h3>
            <span style={{ fontSize: 13, color: 'var(--cx-muted)' }}>{b.missions}</span>
            <p style={{ margin: 0, fontSize: 14 }}>{b.use}</p>
          </article>
        ))}
      </div>
      <h2 style={{ fontSize: 22 }}>Missions</h2>
      <div role="tablist" aria-label="Tier" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        {TIERS.map((t) => <button key={t} role="tab" aria-selected={t === tier} className={t === tier ? 'cx-btn' : 'cx-btn cx-btn--ghost'} style={{ padding: '6px 14px' }} onClick={() => setTier(t)}>{t}</button>)}
      </div>
      <div className="cx-grid">
        {list.map((m) => (
          <article key={m.id} className="cx-card" style={{ height: 'auto' }}>
            <h3 className="cx-ellipsis" title={`${m.id} · ${m.name}`}>{m.id} · {m.name}</h3>
            <p style={{ margin: 0, fontSize: 14, color: 'var(--cx-ink-2)' }}>{m.blurb}</p>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}><Chip>{m.minutes} min</Chip><Chip tone="warn">Unlocks at {m.gate}</Chip></div>
            <div aria-label="Dimensions covered" style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              {DIMENSIONS.map((d, i) => <span key={d} title={d} style={{ fontSize: 11, padding: '1px 8px', borderRadius: 999, background: m.coverage[i] ? 'var(--cx-glow-soft)' : '#F7F1EC', color: m.coverage[i] ? 'var(--cx-ink)' : '#B5A9A3' }}>{d}</span>)}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

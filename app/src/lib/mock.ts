// Fixtures mirroring the prototype's sample data. Replaced by @candexa/api-client calls per docs/PORTING.md.
export const LEVELS = [
  { name: 'Aware', min: 0, max: 29 }, { name: 'Assisted', min: 30, max: 49 }, { name: 'Fluent', min: 50, max: 69 },
  { name: 'Advanced', min: 70, max: 84 }, { name: 'Leading', min: 85, max: 100 },
] as const;
export const levelOf = (score: number) => [...LEVELS].reverse().find((l) => score >= l.min)!;
export const DIMENSIONS = ['Problem framing', 'Directing AI', 'Judgment', 'Adaptation', 'Ownership', 'Initiative'] as const;

export const KPIS = [
  { label: 'Fluency Index', value: '58', delta: '+4 vs last month', href: '/app/reports' },
  { label: 'Adoption', value: '71%', delta: '+6 pts', href: '/app/blueprint' },
  { label: 'Efficiency', value: '3.2×', delta: '+0.4', href: '/app/models' },
  { label: 'AI spend', value: '$4,180', delta: '62% of cap', href: '/app/models' },
];
export const DISTRIBUTION = [14, 22, 34, 21, 9];
export const ATTENTION = [
  { name: 'Aisha Rahman', note: 'Baseline expired in 12 days' }, { name: 'Daniel Mensah', note: 'Fluency down 8 pts' },
  { name: 'Claire Dubois', note: 'No run in 30 days' }, { name: 'Ibrahim Sule', note: 'Pending approval' },
];

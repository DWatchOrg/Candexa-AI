export const BUNDLES = [
  { name: 'Short Baseline', time: '23 min', missions: 'T01 · T03 · T04', use: 'Hiring, before a custom simulation. Keeps total candidate time under an hour.' },
  { name: 'Practitioner', time: '~85 min', missions: 'Baseline + T05–T09', use: 'Ops, customer success, sales and analyst roles. Two sessions.' },
  { name: 'Builder', time: '~2.3 h', missions: 'Practitioner + T10 · T11 · T13–T15', use: 'AI champions, ops leads and automation roles. Three sessions.' },
  { name: 'Engineering', time: '~70 min', missions: 'Baseline + T07 · T12 · T14', use: 'Engineering hiring and upskilling, with a supervised coding agent.' },
  { name: 'Leader', time: '~60 min', missions: 'Baseline + T11 · T16 · T17', use: 'Managers and executives: process calls, sunsetting work, pitching a rollout.' },
];
export const BENCHMARK = [
  { task: 'Research', note: '9 tasks · sources checked', scores: [[86, 0.061, 5.4], [80, 0.052, 4.6], [74, 0.018, 3.1]] },
  { task: 'Analysis', note: '11 tasks · numbers reconciled', scores: [[84, 0.048, 4.2], [81, 0.04, 3.6], [70, 0.014, 2.6]] },
  { task: 'Drafting & writing', note: '8 tasks · tone and facts', scores: [[83, 0.012, 2.0], [85, 0.01, 1.7], [82, 0.004, 1.3]] },
] as const;
export const MODEL_NAMES = ['Claude', 'GPT', 'Gemini'] as const;
export const INTEGRATIONS = [
  ['Candexa runs', 'Every simulation, practice and benchmark run logs events, prompts, edits and scores.', 'Day 1'],
  ['Google Workspace', 'OAuth sign-in plus Admin SDK Reports API to see which AI apps people authorise and use.', 'Day 1'],
  ['Microsoft Entra ID', 'OIDC sign-in. Sign-in logs through Microsoft Graph where the tenant licence allows; else CSV.', 'Day 1'],
  ['AI provider usage', 'Admin usage and cost endpoints (OpenAI, Anthropic) with a read-only admin key, or the monthly CSV.', 'Day 7'],
  ['Customer model keys', 'Estimate shown before every run, spend cap per workspace.', 'Day 2'],
  ['ATS: Ashby, Greenhouse', 'Assessment-partner APIs: they trigger a run; we return score and report URL.', 'Day 30–45'],
  ['Any other ATS / HRIS', 'Share links, CSV, signed webhooks, REST API; wire Zapier or Make yourself.', 'Day 7'],
  ['Files: Drive, SharePoint, Notion', 'OAuth file picker into Studio, read-only, single files only.', 'Day 30–60'],
  ['Slack / Teams', 'Incoming webhook per workspace for alerts.', 'Day 7'],
  ['LMS', 'SCORM 1.2 and xAPI package export.', 'Phase 2'],
  ['Routing tools', 'JSON export of task → model, fallback, evidence for OpenRouter, LiteLLM, Not Diamond.', 'Day 30'],
] as const;

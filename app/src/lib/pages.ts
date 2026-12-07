import type { PageKey } from './access';
// What each screen must contain + PRD story + API area. Source: Platform Spec §2. Drives the stub pages and docs/PORTING.md.
export const PAGE_SPEC: Record<PageKey, { blurb: string; prd: string; api: string }> = {
  dashboard: { blurb: 'Fluency Index, adoption, efficiency, AI spend; level distribution; people needing attention; date window; sample-data toggle.', prd: 'E8.4', api: 'GET /v1/dashboard' },
  library: { blurb: 'AI Baseline hero, tier filters, missions T01–T17 with level gates, new-simulation wizard, ready-made bundles.', prd: 'E5 · 5.2–5.6', api: '/v1/simulations' },
  reports: { blurb: 'Simulation list/grid, per-campaign people, candidate report, compare up to three, share link, ATS hand-off, override with reason, health and fairness.', prd: 'E7 · E8 · 7.5', api: '/v1/campaigns, /v1/reports' },
  people: { blurb: 'Directory, workspaces, invitations, permissions matrix, audit log.', prd: 'E2.2–2.4', api: '/v1/users, /v1/invites, /v1/audit-log' },
  training: { blurb: 'Training & SOPs assigned to the workspace.', prd: 'Phase 2', api: '/v1/training' },
  models: { blurb: 'Write-only keys (last four), status, latency, spend vs cap, rotate; per-workspace access; benchmark leaderboard and routing export.', prd: 'E3 · E9', api: '/v1/model-connections, /v1/benchmarks' },
  intel: { blurb: 'Setup guide, employee consent, provider usage upload, metrics.', prd: 'Blueprint data', api: '/v1/integrations, /v1/consent' },
  approvals: { blurb: 'Agent proposals with evidence; approve / reject / edit; comments.', prd: 'Human-in-the-loop', api: '/v1/approvals' },
  blueprint: { blurb: 'Overview, processes, import. Circular process map, data sources, AI activity map.', prd: 'Phase 3 seed · E9', api: '/v1/blueprints' },
  studio: { blurb: 'Describe / upload / voice; clarifying questions; live draft build; PII check; drafts gallery.', prd: 'E4.1–4.6, 4.8', api: '/v1/studio' },
  integrations: { blurb: 'Catalogue, detail panel, test connection, API keys, webhooks, delivery log.', prd: 'E10', api: '/v1/integrations, /v1/api-keys, /v1/webhooks' },
  settings: { blurb: 'Profile, workspaces, security, organisation, billing, permissions, data export, notifications, danger zone.', prd: 'E1.2 · E11', api: '/v1/me, /v1/org, /v1/billing' },
  jobs: { blurb: 'Candidate pipeline per role.', prd: 'E7', api: '/v1/jobs, /v1/participants' },
  setup: { blurb: 'New-simulation wizard: purpose, audience, missions, weights, model, window, visibility, verification.', prd: 'E5', api: 'POST /v1/campaigns' },
  compare: { blurb: 'Compare up to three candidates.', prd: 'E7', api: 'GET /v1/reports/compare' },
  mybadges: { blurb: 'Badges and certificates.', prd: 'Open', api: '/v1/me/badges' },
};

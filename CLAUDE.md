# Candexa AI — repo guide for Claude

Monorepo: `web/` (LIVE marketing site candexa.ai: Express + static, do not break), `app/` (Next.js, app.candexa.ai), `api/` (NestJS + Swagger, api.candexa.ai), `packages/api-client` (generated from OpenAPI), `db/` (SQL + RLS), `infra/` + `.do/` (DigitalOcean), `design/` (read-only prototype export + PRD).

## Rules
- `design/prototype/*.dc.html` is the visual source of truth; PRD in `design/prd/`; build spec in `design/prototype/Candexa Platform Spec.dc.html`. Port, don't reinvent. Track progress in `docs/PORTING.md`.
- Card standard: `design/DESIGN-RULES.md` (fixed card heights, no overflow, "View all →", auto-fit grids, one dark shell surface).
- Product rule: Candexa never pays for or resells model inference; customer keys are write-only (last four shown).
- API is contract-first: change controllers/DTOs, run `npm run openapi`, then the web app consumes `@candexa/api-client` types. Never hand-write API types in the web app.
- Every tenant table has `org_id` + RLS. Add a cross-org test for every new table.
- Levels: Ready → Fluent → Expert → Executive (0–49/50–69/70–84/85–100); matches the design's code.
- Prototype auth routing lives in `app/src/lib/routing.ts`; production derives role from seat/role records, not email.

## Commands
`npm i` · `docker compose up -d db` · `npm run dev` (app :3000, api :4000, Swagger :4000/docs) · `npm run typecheck && npm test`

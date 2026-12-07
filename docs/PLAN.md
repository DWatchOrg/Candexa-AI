# Candexa AI redesign: plan

Sources: `design/prototype/*.dc.html` (designs), `design/prd/prd-v3.txt` (PRD, 15 Oct), `Candexa Platform Spec.dc.html` (build spec, 22 Oct).
Where PRD and spec differ, the spec wins (PRD header).

## 0. What the repo already had (comparison)
| Area | Repo before | Design | Action |
|---|---|---|---|
| `web/` marketing site (candexa.ai) | Live, Express + static HTML compiled from the design, Stripe checkout + waitlist + demo endpoints, droplet FRA1 behind Caddy | Home, Product, Why, Pricing, Join, Nav, Footer in design | **Keep as is.** Nav/Footer/ModelBlueprint differ slightly from the latest design (14 to 33 changed lines each); re-sync is a separate small task (below). Privacy/terms/success exist only in the repo. |
| `app/` (app.candexa.ai) | README placeholder | ~60 screens, 14 areas, 3 login paths, candidate run | Built here (Next.js). |
| API / DB | `web/server.js` has only waitlist, demo, checkout, Stripe webhook, `pg` pool | Spec section 6 and 7 | Built here (`api/`, `db/`). |
| Infra | Droplet + Caddy + Cloudflare DNS | Not designed | App Platform spec drafted in `.do/app.yaml`, not applied. |

## 1. Architecture
- **app/**: Next.js (App Router, TypeScript). Client-side session for the prototype, API cookie session in phase 2. Typed API access only through `@candexa/api-client`.
- **api/**: NestJS + Swagger (`/docs`, `/docs/openapi.json`). Contract-first: controllers + DTOs are the source; `npm run openapi` writes `packages/api-client/openapi.json`, the typed client is generated from it, CI fails if they drift.
- **db/**: Postgres 16 with one RLS policy per tenant table (`app.org_id`). Verified: `node db/test/rls.mjs`.
- **DigitalOcean**: Managed Postgres, App Platform (app, api, worker), Spaces for uploads/exports. Marketing stays on its droplet. Cloudflare DNS: `app.`, `api.`.
- Product rules enforced in code: model keys write-only (last four only), Candexa never pays for inference (customer keys, estimate before run, workspace spend cap), recommend routing never switch.
- Deviation from the spec: spec step 1 says Supabase; the user chose DigitalOcean, so Auth + RLS run on plain Postgres (own sessions + magic link + Google/Microsoft OIDC).

## 2. Frontend phases (autonomous; no approval needed)
1. Foundation (done): tokens, app shell (one dark surface, collapsible sidebar, assistant panel), role access (7 roles + Employee + Super admin), prototype sign-in routing with tests, dashboard, route for every page.
2. Port each area from the prototype per `docs/PORTING.md`, in this order: Dashboard polish, Simulations library, Reports + candidate report, Organisation, Models, Integrations, Studio, Blueprint, Settings, Approvals, Training, Candidate run, Candexa Open.
3. Replace fixtures with `@candexa/api-client` calls as each endpoint goes real.

## 3. Backend phases (start tomorrow, with DigitalOcean)
Mirror of Spec section 7:
1. Schema, RLS, tenancy tests (schema done and verified locally; apply to Managed Postgres).
2. Auth and provisioning: sessions, magic link, Google/Microsoft, Stripe Payment Link webhook creates org + default workspace.
3. Model gateway: AES-256-GCM key storage, 1-token validation, metering, spend caps, estimate-before-run.
4. Event stream: `activity_events` ingest, run event batching, nightly rollups (pg_cron or worker).
5. Free connectors: Google Reports API, provider usage pull/CSV, Slack webhook.
6. Hand-off: REST v1, API keys (hashed), signed webhooks with retries and delivery log, CSV export.
7. Partner ATS: Ashby, Greenhouse (apply day 1).

## 4. Open decisions (need the user)
- Data region: spec says US, marketing droplet is FRA1, auth screen promises "data stays in your region".
- Where `app.` and `api.` run: App Platform (drafted) vs the existing droplet.
- Staging environment and branch protection on `main`.
- Whether marketing pages get re-synced to the latest design now.
- Spec "still to design": workspace switcher flow, billing upgrade path, Studio versioning, practice mode, candidate accessibility, People improvements.

## 5. Hosting update (7 Dec)
The Next.js app (`app/`) is hosted on **Vercel** (root directory `app`, installs from the repo root so the `@candexa/api-client` workspace resolves, env `NEXT_PUBLIC_API_URL`). The Docker/`.do` app service is no longer needed for the front end; the API and database stay on DigitalOcean. `web/` (marketing) stays on its droplet.

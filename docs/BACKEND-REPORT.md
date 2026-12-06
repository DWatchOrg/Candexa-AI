# Backend report (state at end of night 1, 6 Dec 2026)

## Built and verified
- **API contract** (`api/`): NestJS + Swagger. 35 paths in `packages/api-client/openapi.json`; Swagger UI at `/docs`, JSON at `/docs/openapi.json`. Areas: auth, workspaces/users/invites/audit, dashboard, missions/simulations/studio drafts, campaigns/runs/events, reports (compare, override), model connections + benchmarks + routing export, integrations, API keys, webhooks + deliveries, activity-event ingest, billing usage + Stripe webhook.
- Behaviour already enforced and tested (3 Jest tests): model keys are write-only (last four only); API key secret is shown once and only the hash is stored; request bodies are validated.
- **Typed client**: `@candexa/api-client` generated from the spec; CI fails if the committed spec/client drift from the controllers.
- **Database** (`db/migrations/0001_init.sql`): all table groups from Platform Spec section 6, one RLS policy per tenant table (FORCE RLS), append-only audit/event tables for the app role, separate `selfid` schema. Loaded into real Postgres 16 and cross-org isolation checked (`node db/test/rls.mjs`, run as a non-root user).

## NOT done (everything behind the contract is a stub)
- Controllers use an in-memory `Store`, not Postgres. No authentication: every route is open and acts as a fixed user. **Do not deploy publicly before sessions and guards exist.**
- Model keys are not yet encrypted (`encryptedKey` is a placeholder); no provider validation call, metering or spend caps.
- No worker (nightly rollups, webhook retry, scoring). `.do/app.yaml` references `api/dist/worker.js`, which does not exist yet.
- Stripe webhook does not verify signatures or create orgs. (The live marketing server `web/server.js` already handles Stripe checkout; plan: reuse its logic.)
- Nothing has been applied to DigitalOcean or Cloudflare. No credentials were used.

## Tomorrow (order)
1. Decide data region (US per spec vs FRA) and where app/api run (App Platform draft vs existing droplet).
2. Create Managed Postgres, apply `0001_init.sql`, create the login role in `candexa_app`.
3. Swap `Store` for Postgres repositories with `SET LOCAL app.org_id` per request; add cross-org tests per table.
4. Auth: sessions, magic link, Google/Microsoft OIDC, role from memberships; guard every route; replace the app's localStorage session.
5. Model gateway (encryption, validation, caps), then event ingest + rollups, then webhooks/API keys auth, then ATS.

## Needed from you
- DigitalOcean team/project and region; confirm I should use the App Platform draft.
- Cloudflare zone access for `app.` and `api.` records.
- Google and Microsoft OAuth client IDs (can be dev apps first); Stripe webhook secret; Resend key for magic links.
- Level names: the newest `Candexa App.dc.html` still uses Ready/Fluent/Expert/Executive in its code, while the Platform Spec says Aware to Leading is the decision. The app currently follows the spec; one constant (`app/src/lib/mock.ts`) to change if the spec is out of date.

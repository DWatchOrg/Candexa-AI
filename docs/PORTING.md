# Porting tracker

Source of truth: `design/prototype/Candexa App.dc.html` (template + `DCLogic` class). Older snapshots in that folder are history only.
Status: todo / stub (route exists, placeholder) / done. A port keeps layout, copy, states and role gating; data comes from `@candexa/api-client`.

## Screens (`data-screen-label` in the prototype)

| Screen | Route | Status |
|---|---|---|
| AI activity map | /app/blueprint | stub |
| App | /app/* | stub |
| Auth | /sign-in | done (fixtures) |
| Blueprint map | /app/blueprint | stub |
| Candexa Open | /open | stub |
| Candidate access | /c/[code] | stub |
| Data sources | /app/blueprint | stub |
| Employee · Dashboard | /app/dashboard | done (fixtures) |
| Employee · Organisation | /app/people | stub |
| Employee · Settings | /app/settings | stub |
| Employee · Training & SOPs | /app/training | stub |
| How the numbers work | tbd | todo |
| Mission T03 | tbd | todo |
| My badges | /app/mybadges | stub |
| Onboarding | tbd | todo |
| Open network (staff) | tbd | todo |
| Open · Badges | tbd | todo |
| Open · Contribute | tbd | todo |
| Open · For you | tbd | todo |
| Open · Getting to know you | tbd | todo |
| Open · Sign in | /open/sign-in | stub |
| Open · Verified badge | tbd | todo |
| Prototype | tbd | todo |
| Super admin console | /app/super | done (fixtures) |

## Areas (Platform Spec section 2)

| Area | Route | PRD | Status |
|---|---|---|---|
| Sign-in & onboarding | /sign-in, /app/onboarding | E1.1 E2.1-2.2 | sign-in done |
| Dashboard | /app/dashboard | E8.4 | done (fixtures) |
| Blueprint | /app/blueprint | E9 | stub |
| Reports | /app/reports | E7 E8 7.5 | stub |
| Studio | /app/studio | E4 | stub |
| Simulations | /app/library | E5 | done (fixtures; wizard + bundles to wire) |
| Candidate run | /c/[code], /run/[id] | E6 | stub |
| People | /app/people | E2.2-2.4 | directory done (fixtures); invites, permissions matrix, audit log todo |
| Approvals | /app/approvals | HITL | stub |
| Workspace Intelligence | /app/intel | Blueprint data | metrics, consent, imports done (fixtures); real upload todo |
| Integrations | /app/integrations | E10 | catalogue done; detail panel, API keys, webhooks todo |
| Models | /app/models | E3 E9 | keys + benchmark + routing export done (fixtures) |
| Settings | /app/settings | E1.2 E11 | stub |
| Candexa assistant | panel in shell | cross-cutting | shell only |

## API wiring (12 Dec 2026)

Live mode switches on when `NEXT_PUBLIC_API_URL` is set (production: `https://api.candexa.ai`). Unset, the app runs on prototype fixtures, which is the "sample data" mode.

| Piece | Status |
|---|---|
| Typed client regenerated from the platform API (107 paths) | done |
| `lib/api.ts`: cookie session, CSRF refresh, friendly error messages | done |
| Session from `/v1/auth/me`; persona decided by the API, never by email | done |
| Sign-in (email link, Google, Microsoft), `/auth/verify`, `/auth/callback` | done |
| Notification bell (`/v1/notifications`) in the app shell | done |
| Proactive coach hook `useCoach` + `CoachNudge` (step tip, 45 s stall, thin answer, "Nudge me") | done, to be mounted in the run player when that screen is ported |
| Response schemas for every endpoint (so view models in `lib/models.ts` can be deleted) | todo (backend DTOs) |
| Screens still on fixtures: dashboard, library, reports, people, training, models, intel, approvals, blueprint, studio, integrations, settings, open | todo, one by one |

Proactive AI moments to mount per screen are listed in the platform repo: `docs/PRD-V4.md` section 4.

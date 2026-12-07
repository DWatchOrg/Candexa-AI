# Infra (DigitalOcean + Cloudflare)

Current state (from README): marketing site on droplet `candexa-web` (FRA1) behind Caddy; DNS on Cloudflare.
Target: App Platform spec in `.do/app.yaml` (app, api, worker) + Managed Postgres 16 + Spaces bucket. Nothing here has been applied.

Order of operations (see docs/PLAN.md, phase 2): create Managed Postgres -> run `db/migrations` as the admin role ->
create login role in `candexa_app` -> `doctl apps create --spec .do/app.yaml` -> Cloudflare CNAMEs `app` and `api` (DNS only first, then proxy).
Open decisions: data region (US vs FRA), single vs separate DB for staging, who owns the DO team.

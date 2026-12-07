# Candexa app (app.candexa.ai)

Next.js front end. Hosted on Vercel (project `candexa-app`, root directory `app`, production branch currently `claude/redesign-foundation` until PR #1 merges).

- Local: `npm i` at the repo root, then `npm run dev -w @candexa/web` (http://localhost:3000)
- Env: `NEXT_PUBLIC_API_URL` (see `.env.example` at the repo root)
- Types come from `@candexa/api-client`; regenerate with `npm run openapi`.

# n8n with Claude

This project turns n8n workflows into deployed web apps. Each workflow gets a matching
Next.js/React frontend, tested locally, pushed to GitHub, and deployed on Vercel — so
future changes to either side just get pushed and auto-deploy.

## Layout

```
workflows/<name>/workflow.json   # one n8n workflow export per app
apps/<name>/                     # matching Next.js app, created when that app is built
```

Folder names under `workflows/` and `apps/` must match. Only create an `apps/<name>/`
folder when actually building that app — don't scaffold ahead of need.

Current: `workflows/ugc-ads-veo-sora/workflow.json` (no matching app yet — currently a
Schedule Trigger workflow, not ready for web intake; see Phase 1 below).

## Process (per app)

1. **Audit the workflow** — it needs a Webhook trigger with a clear input schema, and a
   Respond to Webhook node returning exactly what the frontend needs to display. Fix in
   n8n before touching any frontend code.
2. **Build the frontend** in `apps/<name>/` (Next.js + React), calling the workflow's
   webhook URL via an env var.
3. **Test end-to-end locally** — real request through the local app to the live webhook
   and back — before pushing anything.
4. **Push to GitHub.**
5. **Deploy on Vercel**, linked to the GitHub repo, so future pushes auto-deploy.

## Tools

- **n8n MCP** — inspect and edit workflows on the n8n instance; node/template reference.
- **GitHub MCP** — push commits, open PRs.
- **n8n skill** — workflow-building conventions and patterns.
- **front-end-designer skill** — frontend design/build conventions.

Reach for these as each phase above calls for them.

## Conventions

- npm only (no yarn/pnpm).
- Secrets and webhook URLs live in `.env.local`, never committed.
- Keep it lean — no unused scaffolding, no folders for apps that don't exist yet.

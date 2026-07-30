# Novapul UGC Studio

Internal tool for generating AI UGC ad videos (via the `ugc-ads-veo-sora` n8n
workflow) for Novapul clients. Pick a client, fill in the product brief and
photo, generate a video, and track status in "Your Videos".

## Run locally

```bash
cp .env.local.example .env.local   # then set APP_PASSWORD at minimum
npm install
npm run dev
```

Open http://localhost:3000 — you'll land on the login page first.

## Three swap points before this is "real"

This was built UI-first, before the n8n workflow had a webhook. Three things
are stubbed for local dev and need to move to real infrastructure at deploy
time:

1. **The n8n webhook** (`lib/n8n.ts`) — with `N8N_WEBHOOK_URL` unset, jobs
   "complete" via an in-memory timer with a placeholder video. Set the env
   var once the workflow has a Webhook trigger + responds/calls back per the
   shape in that file.
2. **The job store** (`lib/store.ts`) — currently a JSON file at `.data/jobs.json`.
   Fine for one dev machine, not for Vercel's serverless filesystem. Swap for
   Vercel Postgres (or similar) behind the same four functions.
3. **Photo storage** (`app/api/generate/route.ts`) — uploads currently land in
   `public/uploads/`. Swap for Vercel Blob (or similar) so it survives
   serverless deploys and stays reachable by n8n.

## Clients

Fixed list in `lib/clients.ts` — add a client by adding a row.

## Auth

A single shared password (`APP_PASSWORD`) gates the whole app via `proxy.ts`.
Good enough for an internal team tool; not meant for anything more sensitive.

<!-- trigger fresh Vercel build after Root Directory fix -->

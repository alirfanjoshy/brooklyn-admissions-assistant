# Brooklyn College Undergraduate Admissions Assistant

A responsive Bulldog-branded admissions guide for Brooklyn College undergraduate applicants. It combines source-linked answers adapted from the supplied admissions inquiry templates with a conversational AI assistant, a workflow map, and optional consent-based conversation storage.

This is an independent prototype, not an official Brooklyn College service. It cannot access CUNYfirst, view application records, decide eligibility, submit applications, or act on a student’s behalf. Verify deadlines and personal application questions with the College.

## Features

- Answers common first-year, transfer, international, financial-aid, deposit, and enrollment questions with links to official College pages.
- Understands free-form questions, typos, paraphrases, and follow-up context using Groq or the OpenAI Responses API when configured; otherwise the curated FAQ matcher remains available.
- Opens in **Conversation** mode for general questions, admissions help, and contextual follow-ups. Ask for an email at any point in the same thread, or select **Email reply draft** for pasted inquiries. Paste an inquiry (up to 12,000 characters), generate an editable reply, and use **Copy email reply**. Revise in place, use shorter/warmer/formal shortcuts, or paste the next question in the same thread. **New chat** clears the thread for another inquiry. Enter creates a new line; Ctrl/Cmd+Enter submits. Requires `GROQ_API_KEY` or `OPENAI_API_KEY`; drafts are not sent and no mailbox is connected. Supporting sources appear separately from the draft.
- Shows how messages are routed, sourced, answered, referred, and optionally stored.
- Stores chat text in PostgreSQL only after a visitor opts in. It does not ask for names, email addresses, credentials, or student records. Visitors are asked not to include personal details. Conversation records older than 30 days are removed when a later opted-in turn is saved.

## Run locally

Requires Node.js 22 or newer.

~~~sh
npm ci
npm run build
npm run dev
~~~

Open http://localhost:4173. Without `GROQ_API_KEY` or `OPENAI_API_KEY`, the app uses the curated FAQ. Local FAQ mode works without a database; transcript storage requires `DATABASE_URL` pointing to PostgreSQL.

Copy `.env.example` to `.env.local` and set the values you need. Never commit secrets. OpenAI requests use `store:false`; provider retention policies still apply. Groq is selected when `GROQ_API_KEY` is set, with no automatic fallback to a paid provider.

## Deploy on Render

The repository includes `render.yaml` for a Render Blueprint. It defines a Node web service, builds the static bundle, and starts the app on Render’s `PORT`. Set `DATABASE_URL` in Render's Environment settings to the Neon PostgreSQL connection string for the `admissions` database, including its SSL parameters. Keep this value secret. During Blueprint setup, enter `GROQ_API_KEY` as a secret in Render to enable conversational answers; without it, the FAQ remains usable.

The web service uses Render's free plan and may sleep when idle. PostgreSQL is provisioned separately in Neon; the Blueprint no longer creates an expiring Render database. For an existing deployment, replace `DATABASE_URL` in Render and redeploy; updating the Blueprint file alone does not replace an existing secret. The app creates its tables on startup and continues serving the website if storage is unavailable. Restart after restoring database connectivity if initialization failed. Existing conversation records are not automatically copied to the replacement database. See Render’s [free instance limits](https://render.com/docs/free).

## GitHub

Create a repository named `brooklyn-admissions-assistant` and push this project’s `main` branch. Keep the repository private if you do not want the source public. In Render, connect that repository and deploy the `render.yaml` Blueprint. Render can then rebuild the app from repository changes.

## Build and checks

~~~sh
npm run build
npm test
~~~

Tests cover representative question matching, email mode and thread forwarding, input limits, response kinds, AI request validation, citation filtering, Worker routes, consent-gated inserts, origin checks, and cleanup using mocked services. The Render service uses the same static UI and chat handler with a Node HTTP server and PostgreSQL; the Worker build remains for the earlier Cloudflare setup.

## Project layout

- `public/` — user interface, source knowledge, styles, and image assets.
- `server/` — Node HTTP server, AI chat handler, and PostgreSQL persistence.
- `worker/index.js` — legacy Cloudflare Worker and D1 routes.
- `drizzle/` — legacy D1 schema migration.
- `render.yaml` — Render web service and Postgres Blueprint.
- `scripts/` — build, asset, and project checks.

Admissions content is adapted from the supplied 2020 ADMISSIONS INQUIRY TEMPLATES.docx. Procedures and time-sensitive requirements should be verified against current College pages before a public launch. See `CONTENT_REVIEW.md` and `CAMPUS_ARTWORK.md` for content and visual notes.

## Groq setup

Create a key in Groq Console, then add `GROQ_API_KEY` to the Render service’s Environment settings. The default `GROQ_MODEL` is `openai/gpt-oss-20b`. Save and deploy after pushing the updated code. Stay on the Groq free plan for free-tier usage; request and token limits apply. `OPENAI_API_KEY` is not needed for Groq. A configured status is not a live credential test: verify a real answer, a follow-up, and an email draft after deployment.

Groq requests select up to five relevant knowledge entries and retain recent conversation within a 12,000-character budget. Very long threads may omit older turns; restate details if needed. Rate-limit errors display the provider’s retry interval when available. Free-tier usage limits still apply.

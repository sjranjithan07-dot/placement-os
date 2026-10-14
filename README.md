# Placement OS

AI-powered placement preparation platform with a Vite frontend and modular FastAPI backend.

## Run locally

1. Install frontend dependencies with `npm install` and backend dependencies with `python -m pip install -r backend/requirements.txt`.
2. In one terminal, run `npm run server:local` (FastAPI: `http://127.0.0.1:8000`, docs: `http://127.0.0.1:8000/docs`). This always uses local SQLite.
3. In another terminal, run `npm run dev:local` (web: `http://127.0.0.1:5173`).

## Cloud AI (Groq)

The AI mentor, resume analysis, interview coaching, and coding feedback use Groq
through the backend. Add these values to `backend/.env` (never to frontend code):

```env
GROQ_API_KEY=your_groq_key
GROQ_MODEL=llama-3.1-8b-instant
AI_DAILY_REQUEST_LIMIT=10
```

The daily limit is enforced per user in UTC. Increase it only when your Groq
quota and budget can support the additional traffic.

The Vite development server proxies `/api` to FastAPI. SQLite is suitable for local
development. Use PostgreSQL and Redis for multi-user deployment. Coding execution
requires Docker isolation and never falls back to the host machine.

## Production deployment

Use [the deployment checklist](docs/DEPLOYMENT.md) and `.env.production.example`.
The repository includes `docker-compose.production.yml` for a PostgreSQL, Redis,
and FastAPI backend stack. Rotate any Groq key that was exposed before deployment.

## API

Authenticated endpoints cover candidate profiles, company blueprints, adaptive
journeys, configurable round progression, attempts, recovery plans, resume upload,
and text interview/coding practice. Register at `/api/auth/register` or sign in at
`/api/auth/login`; the client stores the resulting bearer token.

---

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

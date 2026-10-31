# PlacementOS deployment checklist

## 1. Rotate the exposed Groq key

The Groq key previously shared in chat must not be used for deployment. Revoke it in the Groq console, create a new key, and add the replacement only to your deployment provider's secret settings. Never put it in frontend code, Git, screenshots, or a `.env.production` file committed to the repository.

## 2. Choose the public URL

The production Compose stack serves the frontend and proxies `/api` through Nginx to FastAPI. Publish the web service behind your HTTPS reverse proxy and leave `VITE_API_URL` empty for this same-origin setup. Set `ALLOWED_ORIGINS` and `FRONTEND_URL` to the public frontend URL.

## 3. Create production secrets

Copy `.env.production.example` into your hosting provider's secret manager and replace every placeholder. Generate long, unique values for `APP_SECRET`, `SANDBOX_RUNNER_TOKEN`, the PostgreSQL password, and the Redis password.

## 4. Start the backend stack

The repository includes `docker-compose.production.yml` for PostgreSQL, Redis, FastAPI, Spring Boot, the web proxy, and the isolated sandbox runner. In a secure server environment, set the required variables in the shell or secret manager, then run:

```bash
docker compose -f docker-compose.production.yml up -d --build
```

Do not expose PostgreSQL, Redis, FastAPI, Spring Boot, or the sandbox runner ports to the public internet. Expose the web service through an HTTPS reverse proxy. The Docker daemon socket is mounted only in the sandbox runner; run that service on a dedicated, disposable VM because access to a Docker daemon carries host-level privileges.

## 5. Deploy the frontend

For the Compose deployment, Nginx serves the built frontend and proxies API requests on the same origin. Verify that the browser can call `https://your-domain.com/api/health`.

## 6. Configure email delivery

Password reset emails remain queued until SMTP settings are configured. Add `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`, and `SMTP_FROM` only if you have an SMTP provider. Test one password reset email before inviting users.

## 7. Pre-launch checks

- Register a new account and log in.
- Complete onboarding and save a profile.
- Open company pages and confirm each official careers link works.
- Record one optional interview answer and verify the editable transcript.
- Submit a coding attempt only with Docker code isolation available.
- Confirm an admin account can review evidence and suspend a test user.
- Confirm an unknown browser origin is rejected by CORS.
- Confirm rate limiting works with Redis available.

## 8. Operational rules

- Use PostgreSQL and Redis before a multi-user public rollout.
- Monitor Groq quota use and set a per-user daily limit you can afford.
- Review company evidence source URLs before publishing historical reports.
- Back up PostgreSQL regularly.
- Rotate secrets whenever they are exposed or when team access changes.

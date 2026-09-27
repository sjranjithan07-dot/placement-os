# PlacementOS deployment checklist

## 1. Rotate the exposed Groq key

The Groq key previously shared in chat must not be used for deployment. Revoke it in the Groq console, create a new key, and add the replacement only to your deployment provider's secret settings. Never put it in frontend code, Git, screenshots, or a `.env.production` file committed to the repository.

## 2. Choose the public URLs

Use two HTTPS addresses:

- `https://your-domain.com` for the Vite frontend
- `https://api.your-domain.com` for FastAPI

Set `VITE_API_URL` to the API URL at frontend build time. Set `ALLOWED_ORIGINS` and `FRONTEND_URL` to the frontend URL in the API environment.

## 3. Create production secrets

Copy `.env.production.example` into your hosting provider's secret manager and replace every placeholder. Generate long, unique values for `APP_SECRET`, the PostgreSQL password, and the Redis password.

## 4. Start the backend stack

The repository includes `docker-compose.production.yml` for PostgreSQL, Redis, and the API. In a secure server environment, set the required variables in the shell or secret manager, then run:

```bash
docker compose -f docker-compose.production.yml up -d --build
```

Do not expose PostgreSQL or Redis ports to the public internet. Only expose the API through an HTTPS reverse proxy or your hosting provider.

## 5. Deploy the frontend

Build the frontend with `VITE_API_URL=https://api.your-domain.com`, then serve the generated `dist/` folder from your frontend host. Verify that the browser can call `https://api.your-domain.com/api/health`.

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

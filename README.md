## What is this?
Simple NestJS auth API for login, register, refresh tokens, and user info. Uses Postgres, JWT access tokens, and refresh tokens stored in DB.

## How to run locally
1. Install deps: `npm install`
2. Copy env vars (create `.env`):
   - `DATABASE_URL=postgres://user:pass@localhost:5432/auth_db`
   - `JWT_ACCESS_SECRET=change-this`
   - `APP_BASE_URL=http://localhost:3000`
   - `PORT=3000`
3. Start Postgres (use Docker or your own)
4. Run dev server: `npm run start:dev`

## How to deploy with Docker Compose
1. Build and start: `docker compose up --build`
2. Compose starts Postgres (`db`) and the Nest app (`auth-service`)
3. App listens on port 3000, DB on 5432 (both mapped to localhost)
4. Update secrets in `docker-compose.yml` before real deployments

# Local Setup Guide

## Step 1: Clone Repository

```bash
git clone <repo-url>
cd prepare-tsenta
```

## Step 2: Start Infrastructure (PostgreSQL & Redis)

```bash
docker compose up -d
```

This starts:
- PostgreSQL on `localhost:5432`
- Redis on `localhost:6379`

## Step 3: Install Dependencies

```bash
npm run install:all
```

This installs packages for all three folders: `mock-site`, `backend`, `desktop`.

## Step 4: Setup Backend Environment

Create `backend/.env`:

```env
PORT=3333
DB_HOST=127.0.0.1
DB_PORT=5432
DB_USER=root
DB_PASSWORD=root
DB_DATABASE=app
REDIS_URL=redis://localhost:6379
FIREWORKS_API_KEY=<get-from-fireworks>
APP_KEY=<any-random-secret>
NODE_ENV=development
```

## Step 5: Run Database Migrations

```bash
cd backend
npm run prisma:migrate:dev
cd ..
```

This sets up PostgreSQL schema.

## Step 6: Start Everything

```bash
npm run dev
```

This starts in parallel:
- Mock site on `localhost:3001`
- Backend API on `localhost:3333`
- Electron app (desktop)

All three will start in separate terminals with color-coded output.

---

## Verify Everything Works

- Desktop app opens automatically
- Fill profile, click Save
- Paste job URL: `http://localhost:3001/jobs/frontend-engineer`
- Click "Scrape & Analyze"
- Watch the job status update (pending → scraping → analyzing → done)
- Click job to see scores and field mappings
- Click "Apply Now" to auto-submit

---

## Stop Everything

```bash
docker compose down
```

Stops PostgreSQL and Redis.

---

## Troubleshooting

**Port already in use:**
```bash
# Change ports in config or kill existing process
lsof -i :3001  # Find process on port 3001
kill -9 <PID>
```

**Database connection failed:**
```bash
# Verify Docker containers are running
docker ps
# Verify credentials in backend/.env match docker compose settings
```

**Fireworks API errors:**
```bash
# Make sure FIREWORKS_API_KEY is set in backend/.env
# Get key from https://fireworks.ai/
```

**Playwright timeout:**
```bash
# Increase timeout in backend if mock site is slow
# Usually not needed for localhost
```

---

## Useful Commands

```bash
npm run dev              # Start everything
npm run dev:mock        # Just mock site
npm run dev:backend     # Just backend
npm run dev:desktop     # Just Electron app

cd backend && npm run prisma:studio  # Open Prisma GUI to view DB
```

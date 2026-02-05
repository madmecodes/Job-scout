# Job Scout

An AI-powered desktop app that automates job applications. Paste a job URL, and the app scrapes it, scores it against your profile, detects form fields, and submits your application.

---

## Quick Demo


https://github.com/user-attachments/assets/7a824b2c-da5f-462f-8226-06ae81728658



## How It Works

### Phase 1: Submit Job URL
- User pastes URL in desktop app
- **React** + **Axios** send `POST /api/jobs/scrape` to backend
- Returns instantly with job ID

### Phase 2: Backend Queues Job
- **AdonisJS** creates Job record (status: `pending`)
- **Prisma** saves to **PostgreSQL**
- **BullMQ** adds to **Redis** queue
- Response: `{ id: 'abc123', status: 'queued' }`

### Phase 3: Desktop Polls Status
- **Redux** updates store with new job
- **Axios** polls `GET /api/jobs/:id` every 3 seconds
- **React** shows job card with status badge (pending → scraping → analyzing → done)

### Phase 4: Background Worker Runs (30-50 seconds)

**Step 1 - Scrape Job Listing**
- **Playwright** launches headless **Chromium**
- Navigates to job URL on mock site
- Extracts title, company, description, skills via CSS selectors
- **Prisma** saves to **PostgreSQL**

**Step 2 - Extract Form Fields**
- **Playwright** opens `/apply` page
- Walks DOM, detects inputs, selects, textareas
- **Prisma** saves 8+ FormField records

**Step 3 - Generate Embeddings**
- Combines job & profile text
- **Fireworks API** (nomic-embed-text-v1.5) returns 192d vectors
- **pgvector** stores vectors in **PostgreSQL**
- Computes cosine similarity in database

**Step 4 - AI Scoring**
- **Deepseek v3.1** (via Fireworks) analyzes job vs profile
- Returns: overallScore, skillMatch, experienceScore, educationScore, projectFit
- Includes suggestions & skill gaps
- **Prisma** saves AnalysisResult

**Step 5 - Field Mapping**
- **Deepseek v3.1** maps profile data to each form field
- Returns: mappedValue + confidence + reasoning
- **Prisma** saves FieldMapping records
- Status: `done`

### Phase 5: Job Becomes Clickable
- Poll gets status: `done`
- **Redux** updates state
- **React** re-renders job as clickable

### Phase 6: View Job Details
- User clicks job → navigates to `/jobs/:id`
- **Axios** fetches analysis + field mappings
- **React** displays:
  - Overall match score (circular)
  - Weighted parameter bars (35% skill, 30% experience, 20% education, 15% project fit)
  - Suggestions & skill gaps
  - Field mapping table
  - "Apply Now" button

### Phase 7: Auto-Submit Application
- User clicks "Apply Now"
- Backend launches **visible Playwright** browser
- Fills each field with AI-mapped values
- Clicks submit
- **Prisma** saves Application record
- Sets Job.appliedAt timestamp
- **React** shows "Applied on [date]"

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Desktop UI** | Electron + React + Redux | User interface & state management |
| **Routing** | React Router (hash-based) | Client-side navigation |
| **HTTP** | Axios | Communication with backend |
| **Styling** | Tailwind CSS | UI styling |
| **Backend** | AdonisJS 6 | REST API framework |
| **Database** | PostgreSQL + pgvector | Data storage & vector similarity |
| **ORM** | Prisma | Database queries & migrations |
| **Job Queue** | BullMQ + Redis | Background task management |
| **Browser Automation** | Playwright + Chromium | Scraping & form submission |
| **Embeddings** | Fireworks API (nomic-embed-text-v1.5) | 192d vectors for similarity |
| **AI Scoring** | Fireworks API (Deepseek v3.1) | Job-profile matching & field mapping |
| **Mock Site** | React + Vite | Local job listings & forms |

---

## Data Flow

```
Desktop App
    ↓ HTTP (Axios)
AdonisJS API
    ├─ Prisma ↔ PostgreSQL (Job, Profile, FormField, AnalysisResult, Application, FieldMapping)
    ├─ BullMQ ↔ Redis (job queue)
    ├─ Playwright → Mock Site (scrape listings & forms)
    └─ Fireworks API (embeddings + Deepseek scoring)
```

---

## Running Locally

```bash
npm run install:all  # Install all dependencies
npm run dev          # Start mock-site, backend, desktop
```

Requires:
- PostgreSQL running
- Redis running
- Fireworks API key in `backend/.env`

---

## Project Structure

```
prepare-tsenta/
├── desktop/         # Electron app (React + Redux)
├── backend/         # AdonisJS server (API + worker)
├── mock-site/       # React test site (scrape target)
└── README.md        # This file
```

---

## Key Features

- **AI-Powered Matching** -- Deepseek scores jobs against your profile
- **Vector Similarity** -- pgvector computes job-profile alignment
- **Smart Field Mapping** -- AI predicts what to fill in each form field
- **Auto-Submit** -- Playwright fills and submits applications
- **Real-Time Polling** -- Desktop shows job processing status in real-time
- **Background Processing** -- Long-running tasks don't block the UI

---

## Architecture

- **3 Independent Processes**: Desktop app, backend server, mock site
- **Asynchronous Pipeline**: 5-step worker runs in background (30-50s per job)
- **Concurrency Control**: Only 1 Playwright browser at a time (resource-efficient)
- **Persistent Queue**: Redis stores jobs; survives crashes and restarts

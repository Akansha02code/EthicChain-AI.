# EthicChain AI - System Architecture

## 1. Project Structure

A monorepo-style structure separating concerns while keeping everything accessible.

```
ethicchain-ai/
├── backend/                 # FastAPI (Python)
│   ├── app/
│   │   ├── api/             # API Endpoints (v1)
│   │   ├── core/            # Config, Security, Database
│   │   ├── models/          # Pydantic & ODM models
│   │   ├── services/        # Business logic (News, AI, Scoring)
│   │   └── main.py          # App entry point
│   ├── tests/
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/                # React + Tailwind (Vite)
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── features/        # Feature-based modules (Dashboard, Reports)
│   │   ├── hooks/           # Custom React hooks
│   │   ├── services/        # API clients
│   │   └── App.jsx
│   ├── package.json
│   └── tailwind.config.js
├── scripts/                 # Utility scripts (seed db, fetch historical data)
└── README.md
```

## 2. API Endpoints Design (FastAPI)

Prefix: `/api/v1`

### Companies
- `GET /companies` - List tracked companies with ethical scores.
- `GET /companies/{id}` - Get detailed profile & timeline.
- `POST /companies` - Add a new company to watch list.

### Analysis & Intelligence
- `POST /analyze/news` - (Admin/Cron) Trigger NewsAPI fetch + NLP analysis for a company.
- `GET /trends` - Aggregated industry ethical trends over time.

### Reports
- `GET /reports/{company_id}` - Generate a summary PDF/JSON of ethical standing.

### Auth
- `POST /auth/login`
- `POST /auth/register`

## 3. Data Flow Diagram

1.  **Ingestion**: Background worker (Celery/AsyncIO in FastAPI) queries `News API` for keywords (e.g., "Child Labor", "Sustainability", "Scandal").
2.  **Processing (AI)**:
    *   **Classification**: Is this positive or negative news? (Sentiment Analysis)
    *   **Categorization**: Tags (Environment, Labor Rights, Governance).
    *   **Summarization**: Generate a 1-sentence tl;dr.
3.  **Storage**: Processed insights stored in `MongoDB` (Collections: `companies`, `incidents`).
4.  **Consumption**: React Frontend requests data via FastAPI.
5.  **Visualization**: Charts/Graphs show ethical score trends over time.

## 4. Deployment Architecture

### Frontend (Vercel)
*   **Build**: Vite build (`npm run build`).
*   **CD**: Auto-deploy on push to `main`.
*   **Config**: `vercel.json` for rewrites to backend (if not using full URL).

### Backend (Render)
*   **Runtime**: Python 3.10+.
*   **Service**: Web Service (Uvicorn).
*   **Environment**: Secrets managed in Render Dashboard.
*   **Worker**: Optional background worker for polling news if not serverless.

### Database (MongoDB Atlas)
*   free-tier M0 sandbox is sufficient for hackathon.
*   Allow access from Render IP (or `0.0.0.0/0` with strong password).

## 5. Security Basics

*   **CORS**: Allow only frontend domain (and localhost).
*   **Environment Variables**:
    *   `NEWS_API_KEY`
    *   `OPENAI_API_KEY` (or HuggingFace token)
    *   `MONGO_URI`
    *   `JWT_SECRET`
*   **Input Validation**: Pydantic models for everything.
*   **Rate Limiting**: Use `slowapi` to prevent API spam.

---
**Tech Stack Summary**:
*   React + Tailwind + Framer Motion (UI)
*   FastAPI + Pydantic (Backend)
*   MongoDB (Data)
*   NewsAPI + Transformers/OpenAI (Intelligence)

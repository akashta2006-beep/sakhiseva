# PulseWire AI

> Autonomous AI Journalism & Multi-Platform Publishing Pipeline

---

## Project Structure

```
pulsewire-ai/
├── backend/
│   ├── routes/
│   │   ├── webhook.py          POST /webhook/news
│   │   ├── workflows.py        GET  /workflows, GET /workflow/{id}
│   │   ├── articles.py         GET  /articles, GET /articles/{id}
│   │   └── posts.py            GET  /posts, GET /posts/{id}
│   ├── models/
│   │   └── schemas.py          Pydantic models for all collections
│   ├── services/
│   │   ├── workflow_service.py CRUD + state machine for workflows
│   │   ├── article_service.py  CRUD for articles
│   │   ├── post_service.py     CRUD + status updates for posts
│   │   ├── trace_service.py    Omium-style event tracing
│   │   └── background_tasks.py BackgroundTasks orchestrator
│   ├── database/
│   │   └── connection.py       MongoDB Atlas (Motor async driver)
│   ├── utils/
│   │   ├── helpers.py          Shared utilities
│   │   └── logger.py           Logging configuration
│   ├── requirements.txt
│   └── main.py
├── docs/
├── .env.example
└── README.md
```

---

## Quick Start (Backend)

```bash
cd backend
pip install -r requirements.txt
cp ../.env.example ../.env   # then fill in MONGODB_URI
uvicorn main:app --reload
```

API docs: http://localhost:8000/docs

---

## API Endpoints

| Method | Path               | Description                          |
|--------|--------------------|--------------------------------------|
| POST   | /webhook/news      | Trigger AI news workflow             |
| GET    | /workflows         | List all workflows (paginated)       |
| GET    | /workflow/{id}     | Workflow detail + full trace log     |
| GET    | /articles          | List generated articles (paginated)  |
| GET    | /articles/{id}     | Single article                       |
| GET    | /posts             | List social posts (paginated)        |
| GET    | /posts/{id}        | Single post                          |
| GET    | /health            | Health check                         |

---

## Branch Strategy

| Branch                   | Owner    | Scope                              |
|--------------------------|----------|------------------------------------|
| feature/backend-core     | Member 2 | FastAPI + MongoDB + APIs           |
| feature/ai-agents        | Member 3 | CrewAI agents + Gemini             |
| feature/publishing-omium | Member 4 | Telegram/Discord/Reddit + Omium    |
| feature/frontend-dashboard | Member 1 | React + Tailwind dashboard       |

---

## Integration Points for Other Members

### Member 3 — AI Agents
- Import `workflow_service.update_workflow_status` to update running state
- Import `article_service.save_article` after Article Agent generates content
- Import `post_service.save_post` after Social Agent generates posts
- Import `trace_service.add_trace` to emit agent events
- Implement `backend/agents/pipeline.py → run_agent_pipeline(workflow_id, topic, source_url)`
- Uncomment the integration call in `services/background_tasks.py`

### Member 4 — Publishing + Omium
- Import `post_service.update_post_status` to mark posts as published/failed
- Import `trace_service.add_trace` to emit publishing events
- Folder: `backend/services/publishing/`

### Member 1 — Frontend
- Base URL: `http://localhost:8000` (dev) / Render URL (prod)
- All responses follow: `{ success, total?, page?, limit?, data }`
- Start with mock data, wire real APIs at integration phase

---

## MongoDB Collections

| Collection | Purpose                          |
|------------|----------------------------------|
| workflows  | Workflow lifecycle documents     |
| articles   | AI-generated news articles       |
| posts      | Social media posts per platform  |
| traces     | Omium-style event audit log      |

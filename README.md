# Yaksha AI 

An AI-powered FAQ, community Q&A, and knowledge-retrieval platform.  
Built with Claude (Anthropic), MongoDB Atlas Vector Search, React + Vite, and a Node/Express API.

---

## Project Structure

```
yaksha-ai/
├── apps/
│   ├── api/               # Express/TypeScript backend
│   └── web/               # React/Vite frontend (Tailwind + Shadcn)
├── packages/
│   └── shared/            # Shared TypeScript types & DTOs
├── docker-compose.yml     # Local dev stack (Mongo + Redis + API + Web)
├── .env.example           # Environment variable template
└── pnpm-workspace.yaml    # Monorepo workspace config
```

---

## Quick Start

### 1. Clone & install dependencies

```bash
git clone <repo>
cd yaksha-ai
pnpm install
```

### 2. Set up environment variables

```bash
cp .env.example .env
```

Edit `.env` and fill in:
| Variable | Required | Notes |
|---|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `ANTHROPIC_API_KEY` | Claude API key |
| `OPENAI_API_KEY` | For text-embedding-3-small |
| `JWT_SECRET` | Random 32+ char secret |
| `JWT_REFRESH_SECRET` | Different random secret |
| `GOOGLE_CLIENT_ID` | Optional | Google OAuth |
| `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth |
| `CLOUDINARY_*` | Optional | File backup storage |
| `REDIS_URL` | Optional | Falls back to in-memory |

### 3. Set up MongoDB Atlas Vector Search index

In your Atlas cluster, create a vector search index on the `chunks` collection:

```json
{
  "fields": [
    {
      "type": "vector",
      "path": "embedding",
      "numDimensions": 1536,
      "similarity": "cosine"
    }
  ]
}
```
Name the index **`vector_index`**.

### 4. Start local dev services

```bash
# Start MongoDB + Redis via Docker
docker-compose up -d mongo redis

# Seed the database
pnpm --filter @yaksha/api seed

# Start API (port 4000)
pnpm --filter @yaksha/api dev

# Start frontend (port 5173) — in another terminal
pnpm --filter @yaksha/web dev
```

Open **http://localhost:5173**

**Default credentials:**
- Admin: `admin@yaksha.ai` / `Admin@1234`
- Demo: `demo@yaksha.ai` / `Demo@1234`

---

## Running Tests

```bash
# Run all API tests
pnpm --filter @yaksha/api test
```

---

## Architecture Overview

```
Browser ──HTTP──▶ React (Vite)
                       │
                 Axios + TanStack Query
                       │
                ──HTTP/SSE──▶ Express API
                                  │
                    ┌─────────────┼─────────────┐
                    │             │             │
                 MongoDB      Anthropic     OpenAI
                 Atlas         Claude     Embeddings
              (documents,   (chat gen)  (text-embed-
               questions,               3-small)
               vector search)
```

### API Modules

| Module | Routes | Description |
|---|---|---|
| `auth` | `/api/auth/*` | JWT auth, Google OAuth, password reset |
| `faq` | `/api/faqs/*` | FAQ CRUD, voting, bookmarks, categories |
| `community` | `/api/community/*` | Questions, answers, comments, notifications |
| `chatbot` | `/api/chatbot/*` | RAG chat (SSE), document upload/processing |
| `admin` | `/api/admin/*` | User management, moderation, analytics |

### Frontend Pages

| Route | Page | Auth |
|---|---|---|
| `/login` | Login | Public |
| `/signup` | Sign Up | Public |
| `/faqs` | FAQ List | Auth |
| `/faqs/:id` | FAQ Detail | Auth |
| `/faqs/new` | Create FAQ | Auth |
| `/community` | Questions List | Auth |
| `/community/ask` | Ask Question | Auth |
| `/community/:id` | Question Detail | Auth |
| `/chat` | AI Chatbot | Auth |
| `/admin` | Admin Dashboard | Admin/Mod |

---

## RAG Pipeline

1. **Document Upload** → PDF/DOCX/TXT file uploaded
2. **Text Extraction** → `pdf-parse` / `mammoth` / UTF-8 decode
3. **Chunking** → 800-char chunks with 100-char overlap
4. **Embedding** → OpenAI `text-embedding-3-small` (1536 dims), batched 20 at a time
5. **Storage** → Chunks stored in MongoDB Atlas `chunks` collection with vector index
6. **Retrieval** → `$vectorSearch` aggregation pipeline → top-5 cosine similarity chunks
7. **Generation** → Claude 3.5 Sonnet with context + citation → SSE streamed response

---

## Docker Deployment

```bash
# Full stack with Docker Compose
docker-compose up --build
```

The `docker-compose.yml` includes:
- MongoDB 7 with auth
- Redis 7
- API server (port 4000)
- Nginx to serve the built frontend (port 80)

---

## Phase 2 Roadmap

- [ ] Full-text search with Atlas Search (fuzzy matching)
- [ ] Email notification delivery (Resend/SendGrid)
- [ ] Push notifications
- [ ] Question bounties
- [ ] Analytics dashboard with more granular metrics
- [ ] Multi-tenant workspace support
- [ ] Enterprise SSO (SAML/OIDC)

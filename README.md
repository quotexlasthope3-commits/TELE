# XCA Agent

AI-powered vibe coding platform. Describe an app in plain language, get a full-stack application.

## Architecture

- **Frontend**: Next.js 14 + React + TypeScript + Tailwind CSS
- **Backend**: NestJS + PostgreSQL + Redis + WebSocket
- **AI Layer**: OpenRouter free-model router with failover, circuit breakers, and caching
- **Agent Pipeline**: 5-stage planner -> scaffolder -> coder -> fixer -> explainer
- **Sandbox**: WebContainer API (browser-based) for live preview
- **Deploy**: BYO GitHub + Railway OAuth flow

## Quick Start

```bash
# 1. Install dependencies
pnpm install

# 2. Start local infrastructure
docker-compose up -d

# 3. Set up database
cp .env.example .env
pnpm db:push

# 4. Run dev servers
pnpm dev
```

## Deploy to Railway

1. Create a Railway project
2. Add PostgreSQL and Redis plugins
3. Set environment variables from `.env.example`
4. Deploy via GitHub integration or `railway up`

## Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_HOST` | Redis host for BullMQ queues |
| `OPENROUTER_API_KEY` | Free API key from openrouter.ai |
| `JWT_SECRET` | Min 32 chars for token signing |
| `ENCRYPTION_KEY` | Min 32 chars for token encryption |

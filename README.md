# HomeScope — Real Estate Platform (Microservices)

Production-style monorepo: **React + TypeScript** frontend, **Express** API Gateway, eight **Node.js microservices** (each with its own **MongoDB** database), **JWT + refresh tokens**, and an **AI service** (OpenAI optional, mock fallback).

## Architecture (3-tier)

| Tier | Components |
|------|----------------|
| **Presentation** | React (Vite), Tailwind CSS, Zustand |
| **Application** | API Gateway (Express) + 8 microservices (Express + REST) |
| **Data** | MongoDB per service (isolated databases on one cluster) |

```mermaid
flowchart LR
  subgraph client [Browser]
    FE[React SPA]
  end
  subgraph gw [Gateway :3000]
    GW[Express proxy]
  end
  subgraph svc [Microservices]
    A[Auth :3001]
    U[User :3002]
    P[Property :3003]
    S[Search :3004]
    I[Inquiry :3005]
    AI[AI :3006]
    N[Notification :3007]
    AD[Admin :3008]
  end
  subgraph db [MongoDB]
    D1[(auth_db)]
    D2[(user_db)]
    D3[(property_db)]
    D4[(search_db)]
    D5[(inquiry_db)]
    D6[(notification_db)]
  end
  FE --> GW
  GW --> A & U & P & S & I & AI & N & AD
  A --> D1
  U --> D2
  P --> D3
  S --> D4
  I --> D5
  N --> D6
  P -. REST sync .-> S
  I -. REST .-> N
  AD -. metrics .-> A & U & P & S & I
```

- **Property → Search**: On create/update/delete, Property service calls Search service `POST/DELETE /internal/index` (header `x-internal-key`) to keep a denormalized search index.
- **Inquiry → Notification**: Sends a simulated email via Notification service.
- **Admin**: Aggregates counts from internal metrics endpoints on other services (plus mock chart series).

## Repository layout

```
/services/auth-service
/services/user-service
/services/property-service
/services/search-service
/services/inquiry-service
/services/ai-service
/services/notification-service
/services/admin-service
/gateway
/frontend
/packages/shared          # JWT helpers (@re-platform/shared)
```

## Prerequisites

- **Node.js 18+**
- **MongoDB** (local or Docker): `docker compose up -d` starts Mongo on port `27017`.

## Setup

1. **Install dependencies** (from repo root):

   ```bash
   npm install
   ```

   Build the shared package once:

   ```bash
   npm run build -w @re-platform/shared
   ```

2. **Environment**: Copy `.env.example` to `.env` in the repo root (optional for local defaults). All services use the same `JWT_SECRET` / `JWT_REFRESH_SECRET` for tokens.

3. **Start MongoDB** (if not already running):

   ```bash
   docker compose up -d
   ```

4. **Run services** — open multiple terminals and start **gateway** plus each service (order does not matter after Mongo is up):

   ```bash
   npm run dev -w gateway
   npm run dev -w auth-service
   npm run dev -w user-service
   npm run dev -w property-service
   npm run dev -w search-service
   npm run dev -w inquiry-service
   npm run dev -w ai-service
   npm run dev -w notification-service
   npm run dev -w admin-service
   npm run dev -w frontend
   ```

   - **API base URL**: `http://127.0.0.1:3000`
   - **Frontend**: `http://127.0.0.1:5173` (proxies `/api` → gateway)

### Admin user

Register via `POST /api/auth/register` with body `{ "email", "password", "role": "admin" }` (demo only — restrict in production). The SPA login uses the same API.

### Optional: OpenAI

Set `OPENAI_API_KEY` in the environment for **ai-service** to use the chat API; otherwise replies are **mock/heuristic**.

## API (via Gateway, prefix `/api`)

| Prefix | Service | Examples |
|--------|---------|----------|
| `/api/auth/*` | Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `GET /auth/me` |
| `/api/users/*` | User | `GET/PATCH /users/me`, `POST/DELETE /users/me/saved/:propertyId` |
| `/api/properties/*` | Property | `GET /properties`, `GET /properties/featured`, `GET /properties/:id`, `POST /properties`, … |
| `/api/search/*` | Search | `GET /search?q=&city=&minPrice=&maxPrice=&listingType=` |
| `/api/inquiries/*` | Inquiry | `POST /inquiries`, `GET /inquiries/mine` |
| `/api/ai/*` | AI | `POST /ai/chat`, `POST /ai/estimate`, `GET /ai/recommendations` |
| `/api/notifications/*` | Notification | `POST /notifications` (body to `/notify` upstream), `GET /notifications/logs` |
| `/api/admin/*` | Admin | `GET /admin/stats` (JWT **admin** role) |

Internal metrics (not exposed through gateway by default; service-to-service):  
`GET /internal/metrics/*` on auth, user, property, search, inquiry services with header `x-internal-key: INTERNAL_SERVICE_KEY`.

## Testing

```bash
npm test
```

Jest tests live under `services/auth-service` and `services/ai-service` (e.g. password hashing, price estimation). If `npm install` reports missing transitive packages, run `npm install` again from a clean shell or delete `node_modules` and reinstall.

## Security notes (production)

- Replace all default secrets; use strong `JWT_SECRET` / `JWT_REFRESH_SECRET`.
- Do not expose `INTERNAL_SERVICE_KEY` / `INTERNAL_SEARCH_KEY` publicly.
- Restrict `role: "admin"` on registration or provision admins via a controlled process.
- Enable TLS, rate limiting, and centralized logging for each service.

## License

MIT (demo project).

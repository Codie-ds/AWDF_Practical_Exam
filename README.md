# SwiftParcel

SwiftParcel is a React 18 and Vite frontend integrated with an Express and MongoDB backend for the AWDF practical examination. Customers can register, sign in, book parcels from operational hubs, view their shipments, and cancel eligible bookings. Agents can advance a known parcel through the backend's permitted status flow.

## Requirements

- Node.js 18 or newer and npm
- MongoDB Atlas account or local MongoDB instance
- A modern browser

## Setup

### Backend

```bash
cd backend
npm install
```

Create `backend/.env` (do not commit it) with your own MongoDB connection string and a long, random JWT secret:

```env
PORT=8000
MONGO_URI=mongodb+srv://<db_username>:<url_encoded_password>@<cluster-host>/<database>?retryWrites=true&w=majority
JWT_SECRET=<long-random-secret>
JWT_EXPIRES_IN=1h
FRONTEND_URL=http://localhost:5173
```

In MongoDB Atlas, create a database user and allow the machine's IP address through Network Access. URL-encode reserved characters in the database password. New public registrations are always assigned the `customer` role. Assign agent roles through a trusted database or administrator process; the frontend has no role selector.

Start the backend from `backend/`:

```bash
npm run dev
```

The API listens on port **8000**. Check `http://localhost:8000/health` for its health response.

### Frontend

In the project root, create `.env`:

```env
VITE_API_URL=http://localhost:8000
```

Install and start Vite from the project root:

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`). Never put MongoDB credentials or the JWT signing secret in the frontend environment; only the API base URL belongs in `VITE_API_URL`.

Create at least one operational hub in MongoDB before booking. The hub document requires `name`, `city`, and a six-digit `pincode`; `isOperational` defaults to `true`.

### Production build

```bash
npm run build
npm run preview
```

Deploy the generated `dist/` directory to a static host and set `VITE_API_URL` to the deployed API origin at build time. Configure the backend's `FRONTEND_URL` to the deployed frontend origin.

## Authentication and API

All API paths use the `/api/v1` prefix. Protected requests send `Authorization: Bearer <JWT>`. Login returns a token and customer object; registration returns a customer object but does not create a login session, so the customer signs in after registering. The browser persists the returned token and customer details in local storage. Invalid or expired tokens on protected requests clear the local session.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Create a customer (`name`, `email`, `password`, optional `phone`) |
| `POST` | `/auth/login` | Public | Sign in (`email`, `password`) |
| `GET` | `/hubs` | Public | List hubs; the booking form filters to operational hubs |
| `PATCH` | `/hubs/:id` | Agent | Set `{ "isOperational": true }` or `false` |
| `POST` | `/parcels` | Customer | Book with `originHubId`, `destinationCity`, numeric `weightKg`, and `serviceType` |
| `GET` | `/parcels/my` | Customer | List the authenticated customer's parcels |
| `PATCH` | `/parcels/:id/cancel` | Authenticated owner | Cancel an owned parcel only while its status is `booked` |
| `PATCH` | `/parcels/:id/status` | Agent | Advance a parcel by exactly one status step |

Parcel statuses progress as `booked` → `in-transit` → `out-for-delivery` → `delivered`. Customers may cancel a parcel while it is `booked`. The backend calculates the authoritative charge: `50 + 20 × weightKg`, multiplied by `1.5` for express service and rounded to a whole number.

### Agent queue limitation

The backend currently does not expose an endpoint for agents to list parcels. The agent screen therefore cannot show a queue and only supports updating a parcel when its MongoDB `_id` is already known. The smallest addition for a complete agent workflow is an authenticated, agent-only parcel-list endpoint that returns the fields needed to identify and advance parcels. Do not expose the customer-only `/parcels/my` route to agents or weaken its authorization.

## Richardson Maturity Model

**Current API level: Level 2.** The API uses resource-oriented paths and HTTP methods (`GET`, `POST`, `PATCH`) with JSON request and response bodies. It does not currently provide hypermedia links or actions in responses, so it does not meet Level 3. Authentication and role checks are implemented, but those do not change the Richardson level.

## Frontend production bundle

Measured from `npm run build` (Vite). Sizes are the build output's raw and gzip figures; the lazy-loaded agent screen is a separate chunk.

| Output | Raw size | Gzip size | Loading behavior |
| --- | ---: | ---: | --- |
| `index.html` | 0.55 kB | 0.34 kB | Initial document |
| Main JavaScript | 198.73 kB | 63.16 kB | Initial application and shared dependencies |
| Stylesheet | 18.64 kB | 4.92 kB | Initial application styles |
| Agent panel JavaScript | 4.65 kB | 1.85 kB | Loaded on demand for the agent route |
| **Total, including agent chunk** | **222.57 kB** | **70.27 kB** | **Agent chunk is fetched only when needed** |

Actual transferred size depends on browser negotiation, deployment compression, and whether the agent route is visited. These figures are from the current build and may change when dependencies or source code change.

## Cache timing

The current Express API does not set explicit `Cache-Control` headers or implement a server-side cache. Treat the TTLs below as **deployment recommendations**, not behavior currently guaranteed by this application. User-specific parcel and authentication responses should not be shared-cached.

| Data/resource | Current policy | Suggested cache timing | Notes |
| --- | --- | --- | --- |
| Hashed frontend assets | Host-dependent | 1 year, `immutable` | Appropriate only for content-hashed files such as Vite's `assets/*` outputs |
| `index.html` | Host-dependent | Revalidate (`no-cache`) | Lets users discover the latest hashed asset names after deployment |
| `GET /api/v1/hubs` | No explicit API cache | 60 seconds, private or public by deployment policy | Short TTL limits stale operational hub status |
| `GET /api/v1/parcels/my` | No explicit API cache | `no-store` | Personalized parcel data; fetch fresh after booking or cancellation |
| Login, registration, and mutation responses | No explicit API cache | `no-store` | Auth and state-changing responses should not be cached |

Configure static asset caching at the production hosting layer and API headers in Express or a trusted reverse proxy before relying on these recommended timings.

## Scaling analysis

### Current strengths

- Frontend assets are static and can be served from a CDN independently of the API.
- The agent panel is lazy-loaded, keeping its code out of the initial route bundle.
- Parcel documents have a compound index on `{ customerId, createdAt }`, matching the customer's parcel lookup and sort.
- MongoDB work is handled through Mongoose's shared connection, and the JSON request body is limited to 1 MB.
- Authorization is checked by the backend; frontend route guards only improve navigation and are not a security boundary.

### Limits and next steps

- Customer parcel reads return the full matching list. Add pagination (for example, cursor-based pagination ordered by `createdAt` and `_id`) before customer counts grow substantially.
- Hub listing reads all hubs on each request. A short cache or conditional requests can reduce repeated reads; invalidate promptly when an agent changes operational status.
- There is no agent parcel queue, rate limiting, request tracing, or server-side cache. Add an agent-only, paginated queue endpoint before expanding agent operations.
- For production, run the API behind TLS and a reverse proxy/load balancer, configure health checks and graceful shutdown, centralize logs and metrics, and size MongoDB indexes against real query patterns.
- Multiple API instances can serve stateless JWT-authenticated requests, provided they share the same JWT configuration and database. Use managed secrets, connection pool limits appropriate to the cluster, and deployment-level autoscaling rather than relying on local development defaults.
- Local storage keeps the JWT accessible to JavaScript. For a higher security bar, consider an `HttpOnly`, `Secure`, `SameSite` cookie session design with CSRF defenses and a corresponding backend change.

## Project layout

```text
Practical_Exam/
├── backend/       Express API, Mongoose models, routes, and middleware
├── src/           React application, routes, context, and components
├── .env           Frontend API URL (local only; do not commit)
└── package.json   Vite scripts and frontend dependencies
```

## Useful commands

| Location | Command | Purpose |
| --- | --- | --- |
| Project root | `npm run dev` | Start the Vite frontend |
| Project root | `npm run build` | Create the production frontend build |
| Project root | `npm run preview` | Preview the production build locally |
| `backend/` | `npm run dev` | Start the API with Nodemon |
| `backend/` | `npm start` | Start the API with Node |

Keep both `.env` files private and out of Git. No Git commit or push is created by these setup instructions.

## Working ScreenShots
<img width="1456" height="834" alt="image" src="https://github.com/user-attachments/assets/6f995cef-5fcf-4e60-aac9-7638fdb2f7e9" />
<img width="1204" height="990" alt="image" src="https://github.com/user-attachments/assets/366572e9-a9e3-4d2c-98d9-48dadd0922bc" />
<img width="1204" height="989" alt="image" src="https://github.com/user-attachments/assets/b28e2973-66e7-4056-956a-b015829c5989" />
<img width="1204" height="994" alt="image" src="https://github.com/user-attachments/assets/e30f618c-f607-4c15-a2f3-a28ac6e4febf" />
<img width="1204" height="987" alt="image" src="https://github.com/user-attachments/assets/d69130d3-4b0e-403e-a7a0-8f544c72bea3" />
<img width="1456" height="834" alt="image" src="https://github.com/user-attachments/assets/abd2edd7-1122-4838-841e-69620ac7e129" />
<img width="1456" height="834" alt="image" src="https://github.com/user-attachments/assets/e54942e9-70ef-4a06-833b-3c6db3425f0f" />
<img width="1456" height="834" alt="image" src="https://github.com/user-attachments/assets/cbedf4a8-1efc-423a-a848-a0bfd65a666b" />

# Meeting Room Booking Frontend

React frontend for the Meeting Room Booking System assessment.

## Tech Stack

- React
- TypeScript
- Vite
- Chakra UI
- Zustand
- TanStack Query
- Axios
- Nginx
- Docker

## Features

- Select a user and persist the selection
- Display the current user's role
- Create and view bookings
- Delete bookings according to backend permissions
- Show validation, permission, and overlap errors
- View reports as Owner or Admin
- Manage users as Admin
- Clear cached server state when switching users

## Role-Based Interface

### User

- View all bookings
- Create bookings
- Delete only their own bookings

### Owner

- All User capabilities
- Delete any booking
- View usage summary
- View bookings grouped by user

### Admin

- All Owner capabilities
- Create users
- Change user roles
- Delete users

All permissions are enforced by the backend. The frontend only hides controls that the selected role cannot use.

## State Management

### Zustand

Used only for client state:

- Selected user
- Persisting the selected user in local storage

### TanStack Query

Used for server state:

- Users
- Bookings
- Usage summary
- Grouped booking reports
- Loading and error states
- Mutation handling
- Cache invalidation

Server data is not duplicated inside Zustand.

## Simplified Authentication

The selected user is stored in Zustand. Axios sends the selected user's ID with protected requests:

```http
X-User-Id: <selected-user-id>
```

The backend loads the user and enforces role permissions.

## Project Structure

```text
frontend/
├── src/
│   ├── api/
│   │   ├── bookings.api.ts
│   │   ├── bookings.queries.ts
│   │   ├── client.ts
│   │   ├── query-keys.ts
│   │   ├── users.api.ts
│   │   └── users.queries.ts
│   ├── components/
│   │   ├── booking-form.tsx
│   │   ├── booking-list.tsx
│   │   ├── provider.tsx
│   │   ├── reports-panel.tsx
│   │   └── user-management-panel.tsx
│   ├── lib/
│   │   └── query-client.ts
│   ├── pages/
│   │   ├── dashboard.page.tsx
│   │   └── user-selection.page.tsx
│   ├── store/
│   │   └── session.store.ts
│   ├── types/
│   │   ├── dashboard.ts
│   │   └── index.ts
│   ├── utils/
│   │   ├── date-time.ts
│   │   └── get-api-error.ts
│   ├── App.tsx
│   └── main.tsx
├── .dockerignore
├── .env
├── Dockerfile
├── nginx.conf
├── package.json
├── package-lock.json
├── tsconfig.json
└── vite.config.ts
```

## Environment Variables

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:4000/api
```

Vite environment variables are embedded during the build.

## Run Locally

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

The backend should be running at:

```text
http://localhost:4000
```

## Scripts

```bash
npm run dev
npm run build
npm run preview
npm run lint
```

## API Integration

The Axios client is configured in:

```text
src/api/client.ts
```

It uses:

```ts
baseURL: import.meta.env.VITE_API_URL;
```

A request interceptor adds `X-User-Id` from the Zustand session store.

## TanStack Query Behavior

When a booking is created or deleted, these queries are invalidated:

- bookings
- usage summary
- grouped bookings

When a user is created, updated, or deleted, relevant user and report queries are invalidated.

The query cache is cleared when switching users so permission-sensitive cached data is not reused.

## Date and Time Handling

The booking form uses `datetime-local`.

Before sending data to the backend, values are converted to ISO format:

```ts
new Date(localDateTime).toISOString();
```

The backend stores timestamps in UTC. The frontend displays them in the browser's local timezone.

## Error Handling

API errors are converted into readable messages through:

```text
src/utils/get-api-error.ts
```

The interface displays backend errors such as:

- invalid time range
- overlapping booking
- permission denied
- user not found
- network failure

## Docker

The frontend uses a multi-stage build:

1. Node builds the Vite application.
2. Nginx serves the generated static files.

Build from the frontend directory:

```bash
docker build   --build-arg VITE_API_URL=http://localhost:4000/api   -t meeting-room-frontend .
```

Run:

```bash
docker run --rm -p 3000:80 meeting-room-frontend
```

Open:

```text
http://localhost:3000
```

## Docker Compose

From the project root:

```bash
docker compose up --build
```

Expected URLs:

```text
Frontend: http://localhost:3000
Backend:  http://localhost:4000
```

Example service:

```yaml
frontend:
  build:
    context: ./frontend
    dockerfile: Dockerfile
    args:
      VITE_API_URL: "http://localhost:4000/api"
  container_name: meeting-room-frontend
  restart: unless-stopped
  ports:
    - "3000:80"
  depends_on:
    - backend
```

Use `http://localhost:4000/api`, not `http://backend:4000/api`, because the React application runs in the browser.

## Nginx

The Nginx configuration supports SPA fallback:

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

Health check:

```bash
curl http://localhost:3000/health
```

## Production Build Warning

Vite may warn that the main bundle is larger than 500 kB. The build still succeeds.

Possible future improvements:

- Lazy-load report and admin panels
- Use dynamic imports
- Split large dependencies into separate chunks

## Current Trade-Offs

- User selection is simplified authentication for the assessment.
- Dashboard navigation uses component state instead of separate routes.
- Delete actions use `window.confirm`.
- Frontend tests were omitted to prioritize required functionality.

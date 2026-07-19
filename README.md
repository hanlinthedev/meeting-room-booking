# Meeting Room Booking System

A full-stack web application for managing bookings for a single meeting room.

The system supports role-based behavior for Admin, Owner, and User accounts, prevents overlapping bookings, provides administrative user management, and includes booking usage reports.

## Live Application

```text
FrontEnd : https://meeting.hanlinaung.dev
Backend : https://meetingapi.hanlinaung.dev
```

## Tech Stack

### Backend

- Node.js
- Express
- TypeScript
- PostgreSQL
- Prisma ORM
- Zod
- Docker

### Frontend

- React
- TypeScript
- Vite
- Chakra UI
- Zustand
- TanStack Query
- Axios
- Nginx
- Docker

## Main Features

- Select a user through simplified authentication
- Clearly display the current user's role
- Create and view meeting-room bookings
- Prevent overlapping bookings
- Allow back-to-back bookings
- Delete bookings according to role permissions
- Create, update, list, and delete users as Admin
- View usage summaries as Owner or Admin
- View bookings grouped by user as Owner or Admin
- Display validation and permission errors
- Run the complete application with Docker Compose

## Roles and Permissions

### User

Can:

- Create bookings
- View all bookings
- Delete their own bookings

Cannot:

- Delete bookings created by other users
- Manage users
- View reports

### Owner

Can:

- Create bookings
- View all bookings
- Delete any booking
- View usage summaries
- View bookings grouped by user

Cannot:

- Create or delete users
- Change user roles

### Admin

Can:

- Create users
- View all users
- Change user roles
- Delete users
- Create bookings
- View all bookings
- Delete any booking
- View reports

All permission checks are enforced by the backend.

## Simplified Authentication

This assessment uses user selection rather than production authentication.

The frontend stores the selected user and sends the following header with protected requests:

```http
X-User-Id: <selected-user-id>
```

The backend loads the selected user from PostgreSQL and applies role-based permission checks.

This approach is intentionally limited to the assessment scope. A production system would use secure authentication such as password login with tokens or server-side sessions.

## Booking Rules

- `startTime` must be before `endTime`
- Bookings must not overlap
- Timestamps must be valid ISO 8601 values
- Timestamps are stored consistently in UTC
- Returned timestamps are displayed in the browser's local timezone
- Back-to-back bookings are allowed

The overlap condition is:

```text
newStart < existingEnd
AND
newEnd > existingStart
```

Therefore, these bookings are allowed:

```text
10:00–11:00
11:00–12:00
```

## User Deletion Behavior

Deleting a user also deletes all bookings created by that user.

This is enforced through a cascading PostgreSQL relationship configured in Prisma:

```prisma
onDelete: Cascade
```

## Architecture

### Backend

```text
HTTP Request
    ↓
Controller
    ↓
Service
    ↓
Repository
    ↓
Prisma
    ↓
PostgreSQL
```

Responsibilities:

- **Controllers:** HTTP request parsing, validation, and responses
- **Services:** use cases, business rules, and permission checks
- **Repositories:** database queries and persistence
- **Prisma:** PostgreSQL access and schema management

Services do not access Prisma directly.

### Frontend State Management

```text
Zustand
└── selected user
└── persisted client/session state

TanStack Query
└── users
└── bookings
└── reports
└── mutations
└── loading and error states
└── cache invalidation
```

Server data is not duplicated in Zustand.

## Project Structure

```text
meeting_room_bookings/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── generated/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── controllers/
│   │   ├── lib/
│   │   ├── middleware/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── Dockerfile
│   ├── prisma.config.ts
│   └── README.md
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── store/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── Dockerfile
│   ├── nginx.conf
│   └── README.md
├── docker-compose.yml
├── README.md
└── .gitignore
```

## Prerequisites

For Docker-based setup:

- Docker
- Docker Compose

For local development:

- Node.js 22 or newer
- npm
- PostgreSQL, or PostgreSQL through Docker

## Quick Start with Docker Compose

### 1. Clone the repository

```bash
git clone <repository-url>
cd meeting_room_bookings
```

### 2. Build and start the services

```bash
docker compose up -d --build
```

### 3. Apply database migrations

```bash
docker compose exec backend npx prisma migrate deploy
```

### 4. Seed initial users

```bash
docker compose exec backend npm run seed:prod
```

If the project uses the compiled seed directly:

```bash
docker compose exec backend node dist/prisma/seed.js
```

Only run a seed script against a persistent production database when it is non-destructive and idempotent.

### 5. Open the application

```text
Frontend: http://localhost:3000
Backend:  http://localhost:4000
```

Health checks:

```text
Frontend: http://localhost:3000/health
Backend:  http://localhost:4000/api/health
```

## Docker Services

The Compose configuration contains:

```text
postgres   PostgreSQL database
backend    Express API
frontend   React production build served by Nginx
```

Useful commands:

```bash
docker compose up -d
docker compose up -d --build
docker compose logs -f
docker compose logs -f backend
docker compose logs -f frontend
docker compose down
```

To delete the local database volume:

```bash
docker compose down -v
```

This permanently removes the local PostgreSQL data.

## Local Development

### Start PostgreSQL

From the project root:

```bash
docker compose up -d postgres
```

### Backend

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev
npm run prisma:seed
npm run dev
```

The backend runs at:

```text
http://localhost:4000
```

Example `backend/.env`:

```env
DATABASE_URL="postgresql://meeting_user:meeting_password@localhost:5432/meeting_room_booking?schema=public"
PORT=4000
FRONTEND_URL="http://localhost:5173"
```

### Frontend

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at:

```text
http://localhost:5173
```

Example `frontend/.env`:

```env
VITE_API_URL=http://localhost:4000/api
```

## Seed Users

The development seed creates users for each role.

```text
Alice Admin   ADMIN
Oliver Owner  OWNER
Uma User      USER
Noah User     USER
```

The user-selection page displays seeded users automatically.

To inspect the database locally:

```bash
cd backend
npx prisma studio
```

## API Overview

### Health

```http
GET /api/health
```

### Selectable Users

Public endpoint used by the simplified login screen:

```http
GET /api/users/selectable
```

### User Management

Admin only:

```http
GET    /api/users
POST   /api/users
PATCH  /api/users/:id/role
DELETE /api/users/:id
```

### Bookings

All authenticated roles:

```http
GET    /api/bookings
POST   /api/bookings
DELETE /api/bookings/:id
```

Deletion permissions:

- User: own bookings only
- Owner: any booking
- Admin: any booking

### Reports

Owner and Admin only:

```http
GET /api/bookings/reports/usage-summary
GET /api/bookings/reports/grouped-by-user
```

## Example Booking Request

```http
POST /api/bookings
Content-Type: application/json
X-User-Id: <user-id>
```

```json
{
	"startTime": "2026-07-20T09:00:00+06:30",
	"endTime": "2026-07-20T10:00:00+06:30"
}
```

Example conflict response:

```json
{
	"error": {
		"code": "BOOKING_CONFLICT",
		"message": "The selected time overlaps with an existing booking."
	}
}
```

## Error Response Format

Application errors:

```json
{
	"error": {
		"code": "FORBIDDEN",
		"message": "You do not have permission to perform this operation."
	}
}
```

Validation errors:

```json
{
	"error": {
		"code": "VALIDATION_ERROR",
		"message": "Invalid request data.",
		"details": [
			{
				"field": "startTime",
				"message": "startTime must be a valid ISO 8601 datetime."
			}
		]
	}
}
```

Common status codes:

```text
400  Validation error or invalid operation
401  Missing or invalid selected user
403  Permission denied
404  Resource not found
409  Booking conflict
500  Unexpected server error
```

## REST Client File

A REST Client-compatible `.http` file is included for manually testing all backend endpoints.

Update these variables before sending requests:

```http
@adminUserId = <admin-id>
@ownerUserId = <owner-id>
@normalUserId = <user-id>
@targetUserId = <target-user-id>
@bookingId = <booking-id>
```

It can be used with the REST Client extension for Visual Studio Code or compatible IDE tooling.

## Production Database Setup

Apply committed migrations with:

```bash
npx prisma migrate deploy
```

Do not use this command in production:

```bash
npx prisma migrate dev
```

Production seed data should be idempotent and must not call destructive operations such as:

```ts
prisma.booking.deleteMany();
prisma.user.deleteMany();
```

Use stable identifiers and `upsert` operations for required production records.

## Deployment

The application can be deployed using services such as:

- Render
- Railway
- Vercel for the frontend
- Any Docker-compatible hosting provider

Required production configuration:

### Backend

```env
DATABASE_URL=<production-postgresql-url>
PORT=<platform-port>
FRONTEND_URL=<deployed-frontend-url>
```

### Frontend build argument

```env
VITE_API_URL=<deployed-backend-url>/api
```

After deployment:

1. Apply Prisma migrations.
2. Run the production-safe seed.
3. Verify backend health.
4. Verify frontend health.
5. Test each role.
6. Add the deployed URLs to this README.

## Build Verification

Backend:

```bash
cd backend
npm ci
npm run build
```

Frontend:

```bash
cd frontend
npm install
npm run build
```

Complete Docker build:

```bash
docker compose build --no-cache
```

## Testing Checklist

### User

- Can select a User account
- Can create a booking
- Can view all bookings
- Can delete their own booking
- Cannot delete another user's booking
- Cannot access reports
- Cannot manage users

### Owner

- Can create and view bookings
- Can delete any booking
- Can view usage summary
- Can view bookings grouped by user
- Cannot manage users

### Admin

- Can create and view bookings
- Can delete any booking
- Can view reports
- Can list users
- Can create users
- Can change another user's role
- Can delete another user
- Cannot change or delete their own account

### Booking Validation

- Rejects start time equal to end time
- Rejects start time after end time
- Rejects identical ranges
- Rejects partial overlaps
- Rejects contained ranges
- Allows back-to-back bookings
- Returns clear error responses

## Design Decisions and Trade-Offs

### Single Meeting Room

No `Room` entity is included because the requirement specifies one meeting room.

Supporting multiple rooms would require adding a room model, storing `roomId` on bookings, and checking overlaps per room.

### Concurrent Booking Creation

The current flow checks for an overlap and then inserts the booking.

Two simultaneous requests could theoretically pass the overlap check before either insert completes.

A production version should enforce this using:

- PostgreSQL exclusion constraints
- Serializable transactions
- Database locking

### Simplified Authentication

`X-User-Id` keeps the assessment focused on roles and booking behavior. It is not production authentication.

### Frontend Navigation

Dashboard sections use component state instead of separate routes to keep the implementation small.

### Bundle Size

Vite may warn that the main JavaScript bundle is larger than 500 kB. The build still succeeds.

Possible future improvements include lazy-loading Admin and Reports features.

## Further Improvements

- Add automated backend tests
- Add frontend component tests
- Add database-level overlap enforcement
- Add secure authentication
- Add pagination and date filters
- Add booking update functionality
- Add audit logging
- Add multiple meeting rooms
- Add CI/CD
- Add OpenAPI documentation

## Detailed Documentation

More detailed documentation is available in:

```text
backend/README.md
frontend/README.md
```

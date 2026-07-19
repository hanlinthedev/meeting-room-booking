# Meeting Room Booking API

Backend API for a single-room booking system with role-based permissions.

## Tech Stack

- Node.js
- Express
- TypeScript
- PostgreSQL
- Prisma ORM
- Docker
- Zod

## Roles

### User

Can:

- Create bookings
- View all bookings
- Delete only their own bookings

Cannot:

- Delete bookings created by other users
- Manage users
- Access reports

### Owner

Can:

- Create bookings
- View all bookings
- Delete any booking
- View bookings grouped by user
- View usage summaries

Cannot:

- Create or delete users
- Change user roles

### Admin

Can:

- Create users
- View all users
- Change user roles
- Delete users
- View all bookings
- Delete any booking
- View reports

## Authentication

This assessment uses simplified authentication.

Each protected request must include the selected user's ID:

```http
X-User-Id: <user-id>
```

The backend loads the user from the database and enforces permissions based on their role.

This approach is intentionally not production-grade. A production system would typically use password authentication and signed access tokens or server-side sessions.

## Booking Rules

- `startTime` must be before `endTime`
- Bookings cannot overlap
- Timestamps must be valid ISO 8601 values
- Timestamps are stored consistently in UTC
- Back-to-back bookings are allowed

Example:

```text
10:00–11:00
11:00–12:00
```

These do not overlap.

Overlap detection uses:

```text
newStart < existingEnd
AND
newEnd > existingStart
```

## User Deletion Behavior

Deleting a user also deletes all bookings created by that user.

This is implemented with a cascading foreign-key relationship in PostgreSQL through Prisma:

```prisma
onDelete: Cascade
```

## Architecture

The backend uses a layered structure:

```text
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

### Controllers

Responsible for:

- Reading HTTP request data
- Running request validation
- Calling services
- Returning HTTP responses

### Services

Responsible for:

- Business rules
- Role and permission checks
- Booking overlap validation
- Use-case orchestration

### Repositories

Responsible for:

- Prisma queries
- Database reads and writes
- Mapping database-specific aggregation results

Services do not access Prisma directly.

## Project Structure

```text
backend/
├── prisma/
│   ├── migrations/
│   ├── generated/
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── controllers/
│   │   ├── booking.controller.ts
│   │   └── user.controller.ts
│   ├── lib/
│   │   └── prisma.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   └── error.middleware.ts
│   ├── repositories/
│   │   ├── booking.repository.ts
│   │   └── user.repository.ts
│   ├── routes/
│   │   ├── booking.routes.ts
│   │   └── user.routes.ts
│   ├── services/
│   │   ├── booking.service.ts
│   │   └── user.service.ts
│   ├── types/
│   │   └── express.d.ts
│   ├── utils/
│   │   ├── app-error.ts
│   │   ├── booking.schemas.ts
│   │   └── user.schemas.ts
│   ├── app.ts
│   └── server.ts
├── .env
├── package.json
├── prisma.config.ts
└── tsconfig.json
```

## Environment Variables

Create a `.env` file inside the backend directory:

```env
DATABASE_URL="postgresql://meeting_user:meeting_password@localhost:5432/meeting_room_booking?schema=public"
PORT=4000
FRONTEND_URL="http://localhost:5173"
```

## Running Locally

### 1. Start PostgreSQL

From the project root:

```bash
docker compose up -d postgres
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Generate the Prisma client

```bash
npx prisma generate
```

### 4. Run database migrations

```bash
npx prisma migrate dev
```

### 5. Seed the database

```bash
npm run prisma:seed
```

### 6. Start the API

```bash
npm run dev
```

The API runs at:

```text
http://localhost:4000
```

## Seed Users

The seed script creates example users for each role.

Example users:

```text
Alice Admin   ADMIN
Oliver Owner  OWNER
Uma User      USER
Noah User     USER
```

Use Prisma Studio to copy their IDs:

```bash
npx prisma studio
```

Then include the selected user ID in requests through `X-User-Id`.

## API Endpoints

### Health Check

#### `GET /api/health`

Authentication required: No

Example response:

```json
{
	"status": "ok"
}
```

---

## User Endpoints

All user-management endpoints require an admin user.

### List Users

#### `GET /api/users`

Headers:

```http
X-User-Id: <admin-user-id>
```

Example response:

```json
{
	"data": [
		{
			"id": "uuid",
			"name": "Alice Admin",
			"role": "ADMIN",
			"createdAt": "2026-07-19T10:00:00.000Z",
			"updatedAt": "2026-07-19T10:00:00.000Z"
		}
	]
}
```

### Create User

#### `POST /api/users`

Headers:

```http
Content-Type: application/json
X-User-Id: <admin-user-id>
```

Request body:

```json
{
	"name": "New User",
	"role": "USER"
}
```

Valid roles:

```text
ADMIN
OWNER
USER
```

### Change User Role

#### `PATCH /api/users/:id/role`

Headers:

```http
Content-Type: application/json
X-User-Id: <admin-user-id>
```

Request body:

```json
{
	"role": "OWNER"
}
```

An admin cannot change their own role.

### Delete User

#### `DELETE /api/users/:id`

Headers:

```http
X-User-Id: <admin-user-id>
```

Successful response:

```text
204 No Content
```

An admin cannot delete their own account.

Deleting a user also deletes their bookings.

---

## Booking Endpoints

### List All Bookings

#### `GET /api/bookings`

Headers:

```http
X-User-Id: <user-id>
```

All roles can access this endpoint.

### Create Booking

#### `POST /api/bookings`

Headers:

```http
Content-Type: application/json
X-User-Id: <user-id>
```

Request body:

```json
{
	"startTime": "2026-07-20T09:00:00+06:30",
	"endTime": "2026-07-20T10:00:00+06:30"
}
```

Example success response:

```json
{
	"data": {
		"id": "uuid",
		"userId": "uuid",
		"startTime": "2026-07-20T02:30:00.000Z",
		"endTime": "2026-07-20T03:30:00.000Z",
		"createdAt": "2026-07-19T10:00:00.000Z",
		"updatedAt": "2026-07-19T10:00:00.000Z",
		"user": {
			"id": "uuid",
			"name": "Uma User",
			"role": "USER"
		}
	}
}
```

### Delete Booking

#### `DELETE /api/bookings/:id`

Headers:

```http
X-User-Id: <user-id>
```

Permissions:

- User: own bookings only
- Owner: any booking
- Admin: any booking

Successful response:

```text
204 No Content
```

---

## Report Endpoints

Only owners and admins can access report endpoints.

### Usage Summary

#### `GET /api/bookings/reports/usage-summary`

Headers:

```http
X-User-Id: <owner-or-admin-id>
```

Example response:

```json
{
	"data": [
		{
			"userId": "uuid",
			"userName": "Uma User",
			"role": "USER",
			"totalBookings": 2
		}
	]
}
```

Users with zero bookings are also included.

### Bookings Grouped by User

#### `GET /api/bookings/reports/grouped-by-user`

Headers:

```http
X-User-Id: <owner-or-admin-id>
```

Example response:

```json
{
	"data": [
		{
			"userId": "uuid",
			"userName": "Uma User",
			"role": "USER",
			"bookings": []
		}
	]
}
```

## Error Response Format

Application errors use this structure:

```json
{
	"error": {
		"code": "BOOKING_CONFLICT",
		"message": "The selected time overlaps with an existing booking."
	}
}
```

Validation errors include details:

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
400  Validation or invalid operation
401  Missing or invalid selected user
403  Permission denied
404  Resource not found
409  Booking overlap
500  Unexpected server error
```

## Build and Production Start

Build:

```bash
npm run build
```

Start compiled application:

```bash
npm start
```

## Current Trade-Offs

### Simplified authentication

The assessment uses `X-User-Id` instead of production authentication to keep the implementation focused on role behavior and business rules.

### Concurrent booking creation

Overlap validation currently performs:

```text
check for overlap
then insert
```

Two simultaneous requests could theoretically pass the overlap check before either insert is completed.

A production implementation should enforce this at database level using one of:

- PostgreSQL exclusion constraints
- Serializable transactions
- Explicit locking

### Single Meeting Room

The current schema does not contain a `Room` entity because the assignment specifies one meeting room. Supporting multiple rooms would require adding `roomId` to bookings and applying overlap checks per room.

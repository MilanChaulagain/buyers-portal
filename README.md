# PropertyHub — Buyer Portal

A full-stack real estate buyer portal built with Node.js, Express, React, and PostgreSQL. Features secure user authentication, property listings, and per-user favorites management.

**Submitted by:** Milan Chaulagain | **Role:** Junior Full-Stack Engineer | **Date:** March 2026

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [System Architecture](#system-architecture)
4. [Database Design](#database-design)
5. [Backend Implementation](#backend-implementation)
6. [Frontend Implementation](#frontend-implementation)
7. [Authentication & Security](#authentication--security)
8. [API Reference](#api-reference)
9. [How to Run](#how-to-run)
10. [User Flows](#user-flows)
11. [Error Handling](#error-handling)
12. [Design Decisions](#design-decisions)
13. [Future Enhancements](#future-enhancements)

---

## Project Overview

PropertyHub is a full-stack buyer portal that implements a complete user authentication system and property favorites dashboard. Users can register, log in, and manage a personalized list of favorite properties.

### Core Features

- User registration with secure password hashing
- User login with JWT-based authentication
- Protected buyer dashboard with user info and role
- Property listings with per-user favorite status
- Add and remove properties from favorites
- Server-side validation and consistent error handling
- Normalized relational database schema using PostgreSQL and Prisma ORM

---

## Technology Stack

### Backend

- **Runtime:** Node.js
- **Framework:** Express.js
- **ORM:** Prisma
- **Database:** PostgreSQL
- **Authentication:** JSON Web Tokens (JWT)
- **Password Hashing:** bcrypt
- **Security:** Helmet
- **Logging:** Morgan

### Frontend

- **Framework:** React.js
- **HTTP Client:** Axios
- **Routing:** React Router DOM
- **Styling:** CSS Modules

### Developer Tools

- Nodemon (auto-restart in development)
- Prisma Studio (database GUI)
- dotenv (environment variable management)

---

## System Architecture

The backend follows a clean three-layer architecture where each layer has a single responsibility:

### Architecture Layers

| Layer | Purpose |
|-------|---------|
| **Routes** | Define API endpoints and bind controllers. No business logic. |
| **Controllers** | Handle HTTP requests/responses. Thin layer (~5-10 lines each). |
| **Services** | Contain all business logic, validation, and data transformation. |
| **Prisma ORM** | Handle database communication with type-safe queries. |

### Folder Structure

```
backend/
├── prisma/
│   └── schema.prisma
├── src/
│   ├── config/
│   │   └── prisma.js
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── property.controller.js
│   │   └── favourite.controller.js
│   ├── services/
│   │   ├── auth.service.js
│   │   ├── property.service.js
│   │   └── favourite.service.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── property.routes.js
│   │   └── favourite.routes.js
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   ├── errorHandler.js
│   │   └── validation.js
│   ├── utils/
│   │   ├── errors.js
│   │   └── response.js
│   ├── app.js
│   └── server.js
│
frontend/
├── src/
│   ├── pages/
│   │   ├── Login.jsx
│   │   └── DashboardNew.jsx
│   ├── components/
│   │   └── Navbar.jsx
│   ├── api/
│   │   └── api.js
│   └── App.jsx
```

---

## Database Design

The database uses a normalized schema (3NF) with three main tables:

### Users Table

| Column | Type | Notes |
|--------|------|-------|
| id | Integer | Primary key, auto-increment |
| name | String | Full name of user |
| email | String | Unique, used for login |
| password_hash | String | bcrypt hash, never plain text |
| role | String | Default: "buyer" |
| created_at | DateTime | Auto-set on creation |

### Properties Table

| Column | Type | Notes |
|--------|------|-------|
| id | Integer | Primary key, auto-increment |
| title | String | Property name |
| location | String | City or address |
| price | Float | Listing price |
| image_url | String | Link to property image |

### Favourites Table

| Column | Type | Notes |
|--------|------|-------|
| id | Integer | Primary key |
| user_id | Integer | Foreign key → users.id |
| property_id | Integer | Foreign key → properties.id |
| created_at | DateTime | Auto-set on creation |

A unique constraint on `(user_id, property_id)` prevents users from saving the same property twice.

### Entity Relationships

- One user has many favorites
- One property has many favorites
- Users and properties are linked through the favorites table (many-to-many)

---

## Backend Implementation

### Authentication Service

**Registration Flow:**
1. Validate name, email, and password are present
2. Validate email format using regex
3. Check password meets minimum length (6 characters)
4. Confirm email is not already registered
5. Hash password using bcrypt (salt factor: 10)
6. Create user record in database
7. Return user data (never return the hash)

**Login Flow:**
1. Validate email and password are present
2. Find user by email
3. Compare submitted password against bcrypt hash
4. Sign JWT containing userId, email, name, and role
5. Return token and user object

### Property Service

Fetches all properties for a logged-in user and includes an `isFavourited` boolean flag on each property, enabling the frontend to display filled or unfilled heart icons.

### Favourite Service

**Add Favorite:**
1. Confirm property exists
2. Check if user already saved this property
3. Create favorites record linking userId to propertyId
4. Return created record with property details

**Remove Favorite:**
1. Find existing favorites record by userId and propertyId
2. If not found, throw NotFoundError
3. Delete the record
4. Return success message

**Security Note:** The `userId` is extracted from the verified JWT payload, not the request body, preventing users from modifying other users' favorites.

---

## Frontend Implementation

### Login Page

Clean form with email and password fields. On submission:
- Calls `POST /api/login`
- Stores returned JWT in localStorage
- Redirects to dashboard
- Displays error messages for validation failures

### Dashboard Page

Protected route that checks for valid token before rendering. Displays:
- Welcome header with user name and role
- Grid of all available properties
- Heart/favorite icon on each card (filled if favorited, empty if not)
- Click to toggle favorite status via API
- "My Favorites" section showing saved properties
- Real-time updates when favorites change

### API Service Layer

Centralized Axios instance that:
- Configures base URL and default headers once
- Automatically attaches JWT Authorization header to all requests
- Catches 401 Unauthorized responses globally and redirects to login
- Clears token from localStorage on session expiry

---

## Authentication & Security

### Password Security

Passwords are hashed with bcrypt before storage. The algorithm uses a configurable cost factor, and plain-text passwords are never stored or logged.

### JWT Authentication

- Issued after successful login with 7-day expiry
- Contains userId, email, name, and role
- Every protected route verifies token signature using JWT_SECRET
- Missing, expired, or tampered tokens return 401 Unauthorized

### Authorization

Users can only access and modify their own data:
- Auth middleware extracts userId from verified token
- All service methods use server-verified userId
- Users cannot modify other users' data by manipulating request parameters

### Security Headers

Helmet middleware applies secure HTTP headers:
- Content-Security-Policy
- X-Frame-Options
- X-Content-Type-Options

### CORS Configuration

CORS accepts requests only from specified frontend origin (via `CORS_ORIGIN` env var). Wildcard (`*`) is not used in production.

### Environment Variables

All sensitive values stored in `.env` file (excluded from version control):
- Database connection string
- JWT secret (generated using Node's crypto module)
- CORS origin

---

## API Reference

### Authentication Endpoints

**POST** `/api/register`
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```
Response (201): `{ "success": true, "data": { "id", "name", "email", "role" } }`
Errors: 400 (validation), 409 (email already registered)

**POST** `/api/login`
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```
Response (200): `{ "success": true, "data": { "token", "user": {...} } }`
Errors: 400 (missing fields), 401 (invalid credentials)

**GET** `/api/me`
```
Headers: Authorization: Bearer [token]
```
Response (200): `{ "success": true, "data": { "id", "name", "email", "role" } }`
Errors: 401 (missing or invalid token)

### Property Endpoints

**GET** `/api/properties`
```
Headers: Authorization: Bearer [token]
```
Response (200): `{ "success": true, "data": [ { "id", "title", "location", "price", "imageUrl", "isFavourited" } ] }`

**GET** `/api/properties/:id`
```
Headers: Authorization: Bearer [token]
```
Response (200): `{ "success": true, "data": {...} }`
Errors: 404 (property not found)

### Favourite Endpoints

**GET** `/api/favourites`
```
Headers: Authorization: Bearer [token]
```
Response (200): `{ "success": true, "data": [ {...} ] }`

**POST** `/api/favourites/:propertyId`
```
Headers: Authorization: Bearer [token]
```
Response (201): `{ "success": true, "data": { "id", "userId", "propertyId" } }`
Errors: 404 (property not found), 409 (already favorited)

**DELETE** `/api/favourites/:propertyId`
```
Headers: Authorization: Bearer [token]
```
Response (200): `{ "success": true, "message": "Removed from favourites" }`
Errors: 404 (favorite not found)

### Health Check

**GET** `/api/health`
Response (200): `{ "success": true, "message": "Server is running", "timestamp": "..." }`

---

## How to Run

### Prerequisites

- Node.js 18 or above
- PostgreSQL installed and running
- npm or yarn

### Step 1: Install Dependencies

```bash
cd backend
npm install

cd ../frontend
npm install
```

### Step 2: Configure Environment Variables

Create `.env` in the backend folder:

```env
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://your_user:your_password@localhost:5432/buyer_portal
JWT_SECRET=your_strong_random_secret
CORS_ORIGIN=http://localhost:5173
```

### Step 3: Generate Prisma Client and Sync Database

```bash
cd backend
npx prisma generate
npx prisma db push
```

### Step 4: Start Backend Server

```bash
npm run dev
```

API running at `http://localhost:3000`

### Step 5: Start Frontend

```bash
cd frontend
npm run dev
```

Frontend running at `http://localhost:5173`

### Step 6: Verify Setup

Navigate to `http://localhost:3000/api/health` and verify:

```json
{ "success": true, "message": "Server is running" }
```

---

## User Flows

### Flow 1: New User Sign-up and First Favorite

1. User navigates to login page and clicks "Register"
2. User fills in name, email, and password (6+ characters)
3. Frontend submits `POST /api/register`
4. Server validates, hashes password, creates user
5. Success message shown; user redirected to login
6. User enters credentials and submits `POST /api/login`
7. Server returns signed JWT
8. JWT stored in localStorage; user redirected to dashboard
9. Dashboard shows all properties with `isFavourited: false`
10. User clicks heart icon on a property
11. Frontend submits `POST /api/favourites/:propertyId`
12. Server creates favorites record
13. Heart icon fills immediately; no page reload
14. Property appears in "My Favorites" section

### Flow 2: Remove a Favorite

1. User on dashboard with saved favorites
2. User clicks filled heart icon on property to remove
3. Frontend submits `DELETE /api/favourites/:propertyId`
4. Server finds and deletes favorites record
5. Heart icon becomes empty; property disappears from favorites

### Flow 3: Session Expiry

1. User's JWT expires after 7 days
2. User returns to dashboard and sends request with expired token
3. Server returns 401 Unauthorized
4. Axios response interceptor catches 401
5. Token cleared from localStorage
6. User redirected to login with expiry message

### Flow 4: Validation Errors

1. User submits registration with password < 6 characters
2. Server returns 400 with: "Password must be at least 6 characters"
3. Error displayed below form field
4. No page reload

---

## Error Handling

The application uses centralized error handling with custom error classes in `utils/errors.js`:

| Error Class | Status | Purpose |
|-------------|--------|---------|
| ValidationError | 400 | Missing or invalid input |
| UnauthorizedError | 401 | Auth failures |
| ForbiddenError | 403 | Authorization failures |
| NotFoundError | 404 | Missing records |
| ConflictError | 409 | Duplicate records |

Service methods throw appropriate typed errors. Controllers don't catch—errors propagate to global `errorHandler.js` middleware, which returns consistent format:

```json
{
  "success": false,
  "message": "Human-readable error description",
  "code": "ERROR_CODE"
}
```

**Benefits:**
- Controllers stay clean and readable
- Consistent error response structure across API
- Unhandled errors caught and returned as 500 responses without stack trace leaks

---

## Design Decisions

### Why Prisma ORM?

Type-safe queries, automatic relation resolution, and SQL injection protection. The abstraction layer cost is offset by improved DX and IDE auto-completion. Complex queries can use `queryRaw` for raw SQL.

### Why JWT?

Stateless authentication enables horizontal scaling—any server instance can validate tokens without shared state. Trade-off: tokens cannot be invalidated before expiry without a blocklist. The 7-day expiry and client-side logout are sufficient for this scope.

### Why Three-Layer Architecture?

Demonstrates understanding of SOLID principles and code organization. Adding features requires touching predictable files in predictable order, showing ability to extend code.

### Why localStorage?

Chosen for simplicity in this assessment. Production apps should use httpOnly cookies, inaccessible to JavaScript and resistant to XSS token theft.

---

## Future Enhancements

### Testing
- Unit tests for all services (Jest + Prisma mocking)
- Integration tests for API endpoints (Supertest)
- Frontend component tests (React Testing Library)

### Features
- Property search and filtering
- Pagination for listings
- User profile editing
- Email verification on registration

### Infrastructure
- TypeScript across codebase
- Docker Compose for one-command setup
- GitHub Actions CI pipeline
- Rate limiting on auth endpoints

### Security
- Move JWT to httpOnly cookies
- Refresh token rotation
- Input sanitization middleware

---

**Built with ❤️**

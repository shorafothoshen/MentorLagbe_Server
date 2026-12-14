# MentorLagbe — Server

<div align="center">

**REST API for the MentorLagbe tutoring marketplace**

[![Express](https://img.shields.io/badge/Express-5-000000?logo=express)](https://expressjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?logo=mongodb)](https://www.mongodb.com/)
[![Better Auth](https://img.shields.io/badge/Better_Auth-JWT-purple)](https://www.better-auth.com/)

</div>

## Overview

MentorLagbe Server is the Express 5 REST API used by the Next.js client. It manages tuitions, applications, bookmarks, payments, and administration while using MongoDB as the shared data store.

The Next.js app owns Better Auth and the `user` collection. The server verifies Better Auth JWTs using the application's JWKS endpoint and derives the authenticated identity from the token.

## Features

- Better Auth RS256 JWT verification
- MongoDB-backed tuition, application, bookmark, and payment storage
- Student, tutor, and admin authorization
- Tuition search, filtering, sorting, and pagination
- Tuition post limits for free tutors
- Bookmark limits for free students
- Duplicate application and bookmark protection
- Admin moderation and analytics
- Stripe payment record storage and Pro-plan upgrade
- Centralized HTTP error handling
- Helmet security headers and CORS support

## Tech Stack

| Area | Technology |
| --- | --- |
| Runtime | Node.js |
| Framework | Express 5 |
| Language | TypeScript |
| Database | MongoDB Native Driver 7 |
| Authentication | Better Auth JWT + JWKS |
| JWT Library | Jose |
| Payments | Stripe |
| Security | Helmet, CORS |
| Development | TSX, Nodemon |

## Project Structure

```text
src/
├── config/
│   ├── db.ts                   # MongoDB connection and collections
│   └── server.ts               # HTTP server startup
├── middlewares/
│   ├── errorHandler.ts         # 404 and error handling
│   ├── verifyRole.ts           # Role guards
│   └── verifyToken.ts          # JWT verification
├── modules/
│   ├── admin/                  # Admin routes
│   ├── application/            # Application routes
│   ├── bookmark/               # Bookmark routes
│   ├── home/                   # Public home routes
│   ├── payment/                # Payment routes
│   └── tuition/                # Tuition routes
├── routes/
│   └── index.ts                # API route mounting
├── types/
│   └── databseCollectionsTypes.ts
├── utils/
│   └── validate.ts
└── app.ts                      # Express application
```

## Getting Started

### Prerequisites

- Node.js 20 or later
- MongoDB or MongoDB Atlas
- Running Better Auth client on port 3000, or at a configured production URL

### Installation

```bash
cd MentorLagbe_Server
npm install
```

Create a `.env` file:

```env
MONGODB_DATABASE_URI=mongodb://localhost:27017
CLIENT_URL=http://localhost:3000
PORT=5000
```

> `CLIENT_URL` is the URL used by this server for CORS and Better Auth JWKS requests. Set it to the same origin as `BETTER_AUTH_URL` in the client.

Never commit `.env` or expose secret values.

## Run the Server

Development:

```bash
npm run dev
```

Build and production start:

```bash
npm run build
npm start
```

The server listens on `http://localhost:5000` by default.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start with Nodemon and TSX |
| `npm run build` | Compile TypeScript into `dist/` |
| `npm start` | Run the compiled server |

## API Routes

### Health

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/` | Public | API status |

### Home

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/home/featured` | Public | Latest six approved, active tuitions |
| `GET` | `/api/home/stats` | Public | Platform counters |

### Tuitions

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/tuitions` | Public | Search, filter, and paginate tuitions |
| `GET` | `/api/tuitions/:id` | Public | Get one approved tuition |
| `GET` | `/api/tuitions/my` | Tutor | Get listings owned by the tutor |
| `POST` | `/api/tuitions` | Tutor | Create a pending tuition |
| `PATCH` | `/api/tuitions/:id` | Tutor | Update an owned tuition |
| `PATCH` | `/api/tuitions/:id/toggle` | Tutor | Toggle active status |
| `DELETE` | `/api/tuitions/:id` | Tutor | Delete an owned tuition |

### Applications

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/applications` | Student | Apply to an approved tuition |
| `GET` | `/api/applications/my` | Student | Get submitted applications |
| `GET` | `/api/applications/applicants` | Tutor | Get applications for tutor listings |
| `PATCH` | `/api/applications/:id/status` | Tutor | Accept or reject an application |
| `DELETE` | `/api/applications/:id` | Student | Cancel a pending application |

### Bookmarks

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/bookmarks` | Student | Get saved tuition listings |
| `GET` | `/api/bookmarks/count` | Student | Get bookmark count and free limit |
| `POST` | `/api/bookmarks` | Student | Save a tuition |
| `DELETE` | `/api/bookmarks/:tuitionId` | Student | Remove a bookmark |

### Payments

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/payments` | Authenticated | Save an idempotent payment record and upgrade the user |
| `GET` | `/api/payments` | Admin | Get all payment history |

### Admin

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/admin/stats` | Admin | Platform statistics |
| `GET` | `/api/admin/users` | Admin | List users |
| `PATCH` | `/api/admin/users/:id/role` | Admin | Update a user's role |
| `GET` | `/api/admin/tuitions` | Admin | List all tuitions |
| `PATCH` | `/api/admin/tuitions/:id/status` | Admin | Approve or reject a tuition |
| `GET` | `/api/admin/transactions` | Admin | List payment transactions |

## Query Parameters

`GET /api/tuitions` supports:

```text
search=<text>
subject=<subject>
classLevel=<class level>
mode=Online|Offline
page=<number>
limit=<1-50>
```

The default page size is 9, with a maximum of 50 items per page.

## Authentication

Protected routes require:

```http
Authorization: Bearer <better-auth-jwt>
```

The server:

1. Reads the JWT from the `Authorization` header.
2. Fetches public keys from `${CLIENT_URL}/api/auth/jwks`.
3. Verifies the JWT signature.
4. Attaches the token identity to `request.user`.
5. Applies the required role guard.

Roles and plans are separate:

- `role: "admin"` — administrative role
- `userRole: "student" | "tutor"` — customer role
- `plan: "free" | "pro"` — subscription plan

## Plan Limits

- Free tutors can publish up to 2 tuition posts.
- Free students can save up to 5 bookmarks.
- Pro tutors and students have no corresponding in-app limits.

## Database

The server uses the `Mentor_Lagbe` database and these collections:

| Collection | Purpose |
| --- | --- |
| `user` | Better Auth users |
| `tuitions` | Tuition listings |
| `applications` | Student applications |
| `bookmarks` | Saved tuition listings |
| `payments` | Payment history |

Unique MongoDB indexes protect duplicate applications and bookmarks.

## Payment Flow

The current implementation verifies Stripe Checkout in the Next.js client and then calls `POST /api/payments`. The server saves the payment, upgrades the user to `plan: "pro"`, and prevents duplicate processing by checking `stripeSessionId`.

Configure secrets and Stripe Price IDs in the client and server `.env` files as described in the [client README](../mentor_lagbe_client/README.md).

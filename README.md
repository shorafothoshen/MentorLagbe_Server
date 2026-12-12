# MentorLagbe Server

Express 5 + TypeScript API backed by the `Mentor_Lagbe` MongoDB database. The
Next.js client authenticates with Better Auth and sends its short-lived JWT as
`Authorization: Bearer <token>` for protected API requests. The API verifies
JWT signatures against Better Auth's JWKS endpoint and reads the current user
role and plan from MongoDB on every authenticated request.

## Configuration

Create a local `.env` file using `.env.example` as a guide:

- `MONGODB_DATABASE_URI`: shared MongoDB connection string.
- `BETTER_AUTH_URL`: origin of the Next.js app, identical to the client's value.
- `CLIENT_ORIGIN`: allowed client origin; comma-separate multiple origins.
- `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`: Stripe Checkout and webhook
  verification keys.
- `PORT`: optional, defaults to `5000`.

The client `.env` must set `NEXT_PUBLIC_API_BASE_URL` to this server's origin
(for example, `http://localhost:5000`). Keep secrets and `.env` files out of
version control.

## Run

```sh
npm install
npm run dev
```

`npm run build` type-checks and compiles the server into `dist/`; `npm start`
starts the compiled server. The server creates the required indexes on startup.

## API

- `GET /health`
- `GET /api/home/tuitions`
- `GET /api/tuitions?search=&subject=&classLevel=&mode=&page=&limit=`
- `GET /api/tuitions/:id`
- `GET /api/tuitions/mine` (tutor)
- `POST /api/tuitions` (tutor; free plan: at most 2 active posts)
- `PATCH /api/tuitions/:id` (owner tutor)
- `PATCH /api/tuitions/:id/status` (owner tutor)
- `DELETE /api/tuitions/:id` (owner tutor)
- `GET /api/applications` (student's applications or tutor's applicants)
- `POST /api/applications` (student; duplicate applications are rejected)
- `PATCH /api/applications/:id/status` (owner tutor)
- `DELETE /api/applications/:id` (student; pending only)
- `GET /api/bookmarks`, `POST /api/bookmarks`, `DELETE /api/bookmarks/:tuitionId` (student)
- `GET /api/admin/overview`
- `GET /api/admin/users`, `PATCH /api/admin/users/:id/role`
- `GET /api/admin/tuitions`, `PATCH /api/admin/tuitions/:id/approval`
- `GET /api/admin/applications`
- `GET /api/admin/payments`
- `POST /api/payments/checkout` (student or tutor)
- `POST /api/payments/webhook` (Stripe-signed `checkout.session.completed`)

Public tuition listing search, filters, and pagination run in MongoDB. Tuition
and application statuses are stored in lowercase as specified in the assignment.
Free students can save up to 5 tuitions; Pro students have no bookmark limit.
Stripe Checkout creates monthly subscriptions at $10 for students and $15 for
tutors. The signed webhook upgrades the account to Pro and stores an idempotent
payment record. Configure a Stripe webhook for
`checkout.session.completed` at `/api/payments/webhook`. The response envelope
is `{ "success": true, "data": ... }`; errors include `success: false` and a
user-safe `message`.

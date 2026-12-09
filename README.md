# MentorLagbe Server

Folder and module scaffold for the MentorLagbe Express server.

The API router is mounted at `/api`, with module routers registered at
`/api/applications`, `/api/tuitions`, and `/api/admin`. Endpoint handlers,
database access, authentication, authorization, and error handling have not
been implemented. `src/app.ts` configures and exports the Express app, while
`src/config/server.ts` loads environment variables and starts the listener.

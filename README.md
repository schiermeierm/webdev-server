# webdev-server

Node.js / Express HTTP server for Kambaz (CS5610, Chapter 6 — MongoDB with Mongoose).

- `npm run dev` — nodemon + tsx on port 4000
- `npm start` — `tsx index.ts` (used by Render)

Environment variables (`.env` locally, Render dashboard in production):
`DATABASE_CONNECTION_STRING` (Atlas URI ending in `/kambaz`; falls back to `mongodb://127.0.0.1:27017/kambaz`), `SERVER_ENV`, `CLIENT_URL` (comma-separated list of allowed client origins), `SERVER_URL`, `SESSION_SECRET`.

On startup, any empty collection (courses, modules, assignments, users, enrollments) is seeded from `Kambaz/Database/*.json`; collections that already hold data are never touched.

`GET /lab6/status` reports whether Mongoose is connected.

## Final project: Kambaz Quizzes

`Kambaz/Quizzes` (quizzes with embedded questions, server-side grading) and `Kambaz/Attempts` (one document per submitted attempt).
Faculty/TA/Admin sessions may create, edit, publish, preview and delete quizzes; students see only published quizzes without the answer key and may submit attempts within the quiz dates and attempt limit.
See the client repository's `DESIGN.md` for the data model, API table and user guide.

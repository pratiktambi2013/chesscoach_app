# ChessCoach LMS

Full-stack learning management system for chess coaches and students.

## Tech Stack
- Frontend: Next.js (React + TypeScript)
- Chess logic: `chess.js`, `react-chessboard`
- Backend: Next.js API routes (Node.js)
- Data storage: local JSON file (`data/app-db.json`)

## Features
- Role-based access control (coach/student)
- Coach can create batches, generate join codes
- Students join batches via codes
- Attendance grid for coaches
- Homework with interactive PGN puzzles validated with chess.js

## Quick Start
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the app:
   ```bash
   npm run dev
   ```
3. Open http://localhost:3000 in your browser.

No database setup is required for local development.

## Data Notes
- App data is stored in `data/app-db.json` and auto-created on first API call.
- Delete `data/app-db.json` to reset local data.

## Project Structure
- `app/` - Next.js app routes and pages
- `app/api/` - REST API endpoints
- `components/` - React components like `ChessHomework`
- `lib/dataStore.ts` - file-backed local datastore

## Notes
- Authentication is simplistic; user info stored in `localStorage`.
- This project is a starting point; additional validation, error handling and security should be added for production.

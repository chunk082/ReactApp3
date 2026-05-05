# ReactApp3 Task Logger

A React + TypeScript task logger built for Assignment 3. The app uses a local
Express API with SQLite instead of Firebase, and the interface is styled with
modern Bootstrap.

## Features

- View tasks fetched from a SQLite database
- Add a new task with a React form
- Mark a task as complete or incomplete
- Delete a task
- Track total, open, and completed task counts
- Bootstrap-based responsive dashboard design

## Tech Stack

- React
- TypeScript
- Vite
- Bootstrap
- Express
- SQLite

## Project Structure

```text
ReactApp3/
├── server/
│   └── index.ts        # Express API and SQLite database setup
├── src/
│   ├── App.tsx         # React task dashboard and form logic
│   ├── App.css         # App-specific styling
│   ├── main.tsx        # React entry point
│   └── index.css       # Global styles
├── tsconfig.json
├── package.json
└── vite.config.js
```

## API Routes

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/tasks` | Fetch all tasks from SQLite |
| `POST` | `/api/tasks` | Add a new task |
| `PATCH` | `/api/tasks/:id` | Mark a task complete or incomplete |
| `DELETE` | `/api/tasks/:id` | Delete a task |

## Getting Started

Install dependencies:

```bash
npm install
```

Start the React frontend and Express API together:

```bash
npm run dev
```

Open the app:

```text
http://localhost:5174/
```

The API can be checked at:

```text
http://localhost:5174/api/tasks
```

## Available Scripts

```bash
npm run dev
```

Runs the Vite React app and the Express SQLite API at the same time.

```bash
npm run typecheck
```

Runs TypeScript checking.

```bash
npm run lint
```

Runs ESLint.

```bash
npm run build
```

Runs TypeScript checking and creates a production build.

## Notes

The SQLite database file is created automatically at `server/tasks.sqlite` when
the server starts. It is ignored by Git so the repository stores the code, not
local database data.

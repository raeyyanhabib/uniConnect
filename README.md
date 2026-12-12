# UniConnect

A full-stack campus collaboration platform built with React, TypeScript, Vite, Express, and Prisma.

## Features
- **Authentication & Verification**: Student registration, campus email validation, JWT auth, and admin portal.
- **Study Partners & Groups**: Discover classmates, manage partner requests, create public/private study groups, and post announcements.
- **Resource Lending**: List books/equipment/notes, submit borrow requests, track lending history, and schedule handovers.
- **Messaging & Notifications**: Real-time polling chat with partners and activity notifications.
- **Lost & Found + Admin Moderation**: Campus lost/found board, user/resource moderation, and PDF reporting.

## Project Structure
```text
├── public/                 # Static public assets
├── server/
│   ├── controllers/        # Express route handlers
│   ├── middleware/         # Auth & caching middleware
│   ├── prisma/             # Prisma schema & seed script
│   ├── routes/             # API route definitions
│   ├── services/           # Background maintenance jobs
│   ├── tests/              # Node built-in API test suite
│   ├── .env.example        # Server environment variable template
│   └── index.js            # Express entrypoint (serves API + dist/)
└── src/
    ├── components/         # Layout shell & shared UI primitives
    ├── data/               # Fallback mock data
    ├── pages/              # Feature pages
    ├── services/           # Typed API fetch wrapper
    ├── styles/             # Theme tokens & CSS
    ├── types/              # TypeScript interfaces
    ├── App.tsx             # Root router & auth state
    └── main.tsx            # React entrypoint
```

## Getting Started

1. **Install dependencies** (also runs `prisma generate`):
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `server/.env.example` to `server/.env` and set your `JWT_SECRET` and `DATABASE_URL`.

3. **Initialize & seed the database**:
   ```bash
   npm run db:push
   npm run seed
   ```

4. **Run in development** (client on `:5173`, API on `:3001`):
   ```bash
   npm run dev
   ```

## Production Deployment

1. Build the Prisma client and Vite frontend bundle (`dist/`):
   ```bash
   npm run build
   ```
2. Start the Express server (serves both `/api/*` and the built frontend):
   ```bash
   npm start
   ```

## Verification Scripts
- `npm run typecheck` — TypeScript check (`tsc --noEmit`)
- `npm run lint` — ESLint check
- `npm test` — Backend API integration tests

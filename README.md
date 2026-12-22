# Alumni Network

A full-stack alumni community platform built with **Next.js 16**, **React 19**, **Tailwind CSS v4**, **Prisma**, and **SQLite** (easily switched to PostgreSQL in production).

## Features

- **Editorial Light & Dark Design** — Warm alabaster, Oxford navy, and burnished amber theme with `Newsreader` display typography, `Geist` body text, and full light/dark mode support via `next-themes`.
- **Alumni Directory** — Search and filter graduates, students, and recruiting partners by department, class year, and mentorship availability.
- **Events & Reunions** — Browse upcoming and past gatherings, view event detail pages with registered attendees, enforce capacity limits, RSVP, or publish new events.
- **Alumni Job Board** — Full database-backed career board with job-type filtering, persistent **Quick Apply** and **Save** bookmarking, and role posting.
- **Mentorship Program** — Public mentor roster, structured introduction requests, and mentor-side accept/decline/complete workflows.
- **Giving & Campaigns** — Live fundraising campaigns with atomic donation updates, anonymous giving support, and a donor feed.
- **Global Search** — Fuzzy search across alumni, events, jobs, and campaigns powered by `fuse.js`.
- **Role-Aware Dashboards & Admin Console** — Live metrics for Alumni, Students, Recruiters, and an Admin verification console.
- **Hardened Auth & APIs** — `jose` HS256 JWTs stored in `HttpOnly` `SameSite=Lax` cookies, `bcryptjs` password hashing, `zod` v4 validation on every mutation, and Next.js 16 `proxy.ts` route protection.

## Getting Started

```bash
npm install
cp .env.example .env.local   # set a strong JWT_SECRET
npm run db:setup             # pushes Prisma schema and seeds demo data
npm run dev                  # starts development server on http://localhost:3000
```

## Demo Accounts

All seeded accounts share the password **`Alumni2026!`**:

| Role | Email |
| :--- | :--- |
| Admin | `admin@alumninetwork.edu` |
| Alumni / Mentor | `sarah.chen@alumninetwork.edu` |
| Alumni / Founder | `marcus.reed@alumninetwork.edu` |
| Student | `maya.lin@alumninetwork.edu` |
| Recruiter | `claire.dubois@alumninetwork.edu` |

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Generate Prisma client and build for production
- `npm run start` — Start production server
- `npm run typecheck` — Run TypeScript check
- `npm run lint` — Run ESLint
- `npm run db:push` — Push Prisma schema changes to SQLite
- `npm run db:seed` — Seed sample records
- `npm run db:setup` — Push schema and seed database

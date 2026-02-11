# Wonka Besteladviseur

## Overview

Wonka Besteladviseur (Wonka Order Advisor) is a Dutch-language web application for bookstores that helps optimize order quantities for books from "Wonka" publishers. Users upload Excel/CSV order files, the app identifies which items come from Wonka publishers, analyzes the order quantities, and suggests cost-optimal adjustments. Users can review recommendations, accept/reject individual suggestions, and export the modified order back to Excel.

The app follows a client-server architecture with a React frontend and Express backend, using PostgreSQL for the database schema (Drizzle ORM) and connecting to an external Retool-hosted PostgreSQL database for the live publisher list.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend (client/)
- **Framework**: React with TypeScript, bundled by Vite
- **Routing**: Wouter (lightweight router) with two routes: Dashboard (`/`) and 404
- **State Management**: TanStack React Query for server state, React useState for local state
- **UI Components**: shadcn/ui (new-york style) built on Radix UI primitives with Tailwind CSS v4
- **Animations**: Framer Motion for dashboard transitions
- **Core Business Logic**: Client-side Excel parsing and order analysis in `client/src/lib/wonka-logic.ts` using the `xlsx` library. The Wonka publisher matching uses Fuse.js for fuzzy string matching.
- **Key Workflow**: Upload file → parse spreadsheet client-side → match publishers against Wonka list → generate quantity recommendations → display in results table → allow accept/reject → export modified file

### Backend (server/)
- **Framework**: Express 5 on Node.js with TypeScript (tsx runtime)
- **API Routes**: Minimal — `/api/publishers` (fetches Wonka publisher list from Retool DB) and `/api/health` (connection check)
- **Database Schema**: Drizzle ORM with PostgreSQL dialect. The local schema (`shared/schema.ts`) defines a `users` table but the app primarily reads from an external Retool database.
- **Storage**: In-memory storage implementation (`MemStorage`) for user data — not yet connected to PostgreSQL for users.
- **Dev Server**: Vite dev server proxied through Express in development; static file serving in production.

### Data Flow
1. On load, the dashboard fetches `/api/publishers` to get the dynamic Wonka publisher list from Retool DB
2. If the API fails, it falls back to a hardcoded publisher list in `client/src/lib/types.ts`
3. File analysis happens entirely client-side — no file upload to server
4. Publisher matching combines exact matching and fuzzy matching (Fuse.js, threshold 0.4)

### Build System
- **Development**: `npm run dev` runs tsx to start the Express server which sets up Vite middleware for HMR
- **Production Build**: `npm run build` runs a custom build script that uses Vite for the client and esbuild for the server, outputting to `dist/`
- **Database Migrations**: `npm run db:push` uses drizzle-kit to push schema changes

### Path Aliases
- `@/*` → `client/src/*`
- `@shared/*` → `shared/*`
- `@assets` → `attached_assets/`

## External Dependencies

### Databases
- **PostgreSQL (Drizzle)**: Local database configured via `DATABASE_URL` environment variable. Used with Drizzle ORM for schema management. Currently defines a `users` table.
- **Retool PostgreSQL**: External database configured via `RETOOL_DATABASE_URL` environment variable. Contains the publisher list table `"2026-Libris uitgeverslijst"` with columns for publisher name, concern group, and Wonka membership flag. Connected via `pg` Pool with SSL (rejectUnauthorized: false).

### Key NPM Libraries
- **xlsx**: Client-side Excel file parsing and generation
- **fuse.js**: Fuzzy string matching for publisher name comparison
- **framer-motion**: UI animations
- **react-dropzone**: File drag-and-drop upload interface
- **drizzle-orm / drizzle-kit / drizzle-zod**: ORM, migration tooling, and Zod schema generation
- **wouter**: Client-side routing
- **@tanstack/react-query**: Async data fetching and caching
- **shadcn/ui + Radix UI**: Component library foundation
- **Tailwind CSS v4**: Styling (via `@tailwindcss/vite` plugin)

### Environment Variables Required
- `DATABASE_URL` — PostgreSQL connection string for the local Drizzle database
- `RETOOL_DATABASE_URL` — PostgreSQL connection string for the external Retool database containing publisher data
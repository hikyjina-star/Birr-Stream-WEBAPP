# BirrStream

Ethiopian Birr financial web app — a Task-and-Invest / MLM platform where users earn ETB by completing daily tasks, activating VIP investment packages, and building referral networks.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/birrstream run dev` — run the React frontend (port 21707, proxied at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/scripts run seed` — seed packages and daily tasks into DB
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + TailwindCSS v4, wouter routing, React Query
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/db/src/schema/` — DB schema (users, packages, transactions, tasks, referrals)
- `lib/api-spec/` — OpenAPI spec (source of truth for API contract)
- `lib/api-zod/src/generated/` — Zod schemas generated from spec
- `lib/api-client-react/src/generated/` — React Query hooks generated from spec
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/birrstream/src/pages/` — All 16 pages
- `artifacts/birrstream/src/components/layout.tsx` — AppLayout with dark bottom nav
- `artifacts/birrstream/src/index.css` — CSS variables (cream palette, pink primary)

## Architecture decisions

- **Token-based auth with in-memory session store**: Tokens stored as `birr_userId_timestamp_random` in a Map. Simple but works for MVP; no refresh tokens.
- **40% reserve rule**: When a VIP package is active, withdrawal is capped at `balance - (package_cost × 0.4)` to ensure platform liquidity.
- **Contract-first API**: OpenAPI spec is the single source of truth. Never edit generated files in `api-zod` or `api-client-react` directly — run codegen instead.
- **3-tier MLM commission structure**: Level 1 direct referrals earn highest commissions; levels 2 and 3 earn progressively less.

## Product

- **Dashboard**: Balance cards, login streak check-in (+5 ETB/day), active package progress, quick nav
- **VIP Packages**: 9 tiers from 500 ETB (VIP 1) to 250,000 ETB (VIP Alpha); 4 premium tiers locked via VIP Upgrades
- **Daily Tasks**: 6 tasks (stream videos, join Telegram, share referral, etc.) each rewarding 10–25 ETB
- **Deposit/Withdraw**: Telebirr-based deposits with receipt upload; withdrawals subject to 40% reserve rule
- **Referral System**: 3-level affiliate network with commission tracking
- **VIP Upgrades**: Earn locked premium packages by growing referral network (no cash required)
- **Transactions**: Full history with type filters (deposits, withdrawals, tasks, commissions)
- **Support**: AI chatbot with 5 preset FAQ topics

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Run `pnpm run typecheck:libs` before leaf package typechecks if `@workspace/db` exports appear missing (stale declarations).
- The seed script must run after DB push to populate packages and daily_tasks tables.
- Sessions are in-memory only — restarting the API server logs everyone out.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details

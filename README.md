# Auric QR Platform

Auric is a production-shaped QR SaaS ecosystem scaffold: premium web app, PWA support, Expo mobile shell, NestJS API architecture, shared theme/domain packages, analytics primitives, and test coverage for the QR validation core.

## Apps

- `apps/web` - Next.js 16, React 19, MUI 9, Emotion, Framer Motion, Apollo Client, Zustand, React Hook Form, Zod, next-intl, Recharts.
- `apps/api` - NestJS, GraphQL, Prisma, PostgreSQL, Redis, JWT, WebSockets architecture.
- `apps/mobile` - Expo Router React Native app shell for QR creation, scanner, offline history, and sharing.

## Packages

- `packages/theme` - semantic MUI tokens, typography, shadows, motion values, glass utilities.
- `packages/utils` - QR payload builders, Zod schemas, health scoring, supported QR types.
- `packages/graphql` - schema operations and codegen config surface.
- `packages/analytics` - typed event contracts and aggregation helpers.

## Commands

```bash
pnpm install
pnpm run dev
pnpm run build
pnpm run test
pnpm run test:e2e
```

The first production slice emphasizes the web/PWA product experience and domain architecture. Backend and mobile are scaffolded with concrete modules and contracts so the platform can be expanded without rewiring the repo.

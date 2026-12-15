# Credvan

Earned wage access app: workers get part of their earned pay before payday.

> Status: pre-funding build (Dec 2026 – Jan 2027).

## Stack
Expo (React Native) · Expo Router · TypeScript · Supabase (Postgres, Auth, RLS) · Stripe Connect · Plaid

## Run locally
```bash
npm install
cp .env.example .env   # fill in values; never commit .env
npx expo start
```

Checks: `npm run typecheck` · `npx expo lint`

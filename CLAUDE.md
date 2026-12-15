# Credvan — Claude Code guide

@AGENTS.md

Read this whole file before any task. It overrides defaults; the user's instructions in-session override it.

## Product
Credvan is an Earned Wage Access (EWA) platform for US small businesses ("DailyPay for SMBs, plus a staffing incentive").
- **Employers** create shifts and can flag hard-to-fill ones as **Premium Shifts**. Completing a Premium Shift unlocks *immediate* wage access for the employee.
- **Employees** browse/claim shifts and request **advances** against earned-but-unpaid wages (standard EWA from payroll data, or Premium unlocks).
- Money moves employer → employee via **Stripe Connect**; bank accounts are verified via **Plaid**.

## Stack
Expo SDK 57 (React Native 0.86, React 19) · Expo Router · TypeScript (strict) · Supabase (Postgres, Auth, RLS) · Stripe Connect (`@stripe/stripe-react-native`) · Plaid (`react-native-plaid-link-sdk`).

## Commands
```bash
npx expo start            # dev server (Expo Go works until Plaid is wired in — see Gotchas)
npm run typecheck         # tsc --noEmit — must be 0 errors before a step is "done"
npx expo lint             # lint
npx expo-doctor           # dependency/config health
npx expo install <pkg>    # ALWAYS use for adding packages (SDK-matched versions)
npm run gen:types         # regenerate types/supabase.ts (needs `npx supabase login` once)
```

## Layout
```
app/                      Expo Router — every file is a route
  _layout.tsx             root: session + role gate, redirects to the right group
  (auth)/                 login, signup, role-select
  (employer)/             dashboard, shifts, onboarding
  (employee)/             feed, advance, onboarding
components/               reusable UI primitives (no data fetching)
hooks/                    useSession and other stateful hooks
lib/supabase.ts           the ONLY Supabase client (typed with Database)
lib/constants.ts          env-derived config (Stripe key, Plaid env)
constants/theme.ts        design tokens extracted from Figma — the only source of colors/type/spacing
types/supabase.ts         GENERATED — never hand-edit; run `npm run gen:types`
.claude/skills/           ui-ux-pro-max design skill
```
Import with the `@/` alias (`@/lib/supabase`). Keep non-route code out of `app/`.

## Data model (Supabase, 14 tables — already built; schema changes go through migrations, never ad-hoc)
- Identity: `profiles` (1:1 with `auth.users`, carries the user's role) → `employers` / `employees`
- Compliance: `employer_kyc`, `employee_kyc`, `payment_methods`
- Work & pay: `payroll_periods`, `employee_earnings`, `shifts` (incl. Premium flag)
- Advances: `advance_requests` + `advance_request_transitions` (append-only state-change log — every status change inserts a transition row; never update status without one)
- Ledger (double-entry): `accounts` → `journal_entries` → `ledger_lines`. Every journal entry's lines **sum to zero**. Balances are derived from lines, never stored as a mutable number. Corrections are reversing entries, never edits.

Always check `types/supabase.ts` for exact column names — do not guess.

## Non-negotiable rules
- **IMPORTANT: Money is integer cents** (`bigint` in Postgres, `number` of cents in TS, named `*_cents`). Never floats, never `toFixed` math. Format only at the display edge.
- **IMPORTANT: Never store raw SSN, bank account, or routing numbers.** Store Plaid/Stripe tokens/IDs and `last4` only. Never log PII or tokens.
- **IMPORTANT: RLS everywhere.** Policies use `(select auth.uid())` (wrapped in `select` for per-statement caching), never bare `auth.uid()`.
- **Never hard delete.** Set `archived_at`; read queries filter `.is('archived_at', null)`.
- **No `any`.** Use generated `Database` types (`Tables<'profiles'>` etc.), `unknown` + narrowing for errors.
- **Secrets:** only `EXPO_PUBLIC_*` vars reach the app bundle (treat them as public). The Supabase **service-role key, Stripe secret key, Plaid secret never ship in the app** — they belong in Supabase Edge Functions. `.env` is gitignored; update `.env.example` when adding a var.
- Money-moving and state-machine logic runs server-side (Edge Functions / Postgres functions), not in the client.

## Design (Figma is the source of truth)
- File: **Credvan Employee Mobile App — Core Flow**, key `553jS0sC62YRXCgGLtE8C9`.
- Build every screen pixel-perfect from its Figma frame: exact colors, font family/weight/size/line-height, spacing, radii, and assets (export logo/icons as SVG from Figma). **Do not invent design decisions.**
- Access: Figma MCP if loaded; otherwise REST API with `X-Figma-Token: $FIGMA_TOKEN` (from `.env`, never committed): `GET /v1/files/<key>/nodes?ids=<nodeId>`, `GET /v1/images/<key>?ids=…&format=svg`.
- New tokens go in `constants/theme.ts` first; components never contain raw hex values or magic numbers.
- Use the `ui-ux-pro-max` skill only where Figma is silent (states, accessibility, touch targets ≥44pt, safe areas) — never to override Figma. Run its search with `python .claude/skills/ui-ux-pro-max/scripts/search.py "<query>" --stack react-native`.

## Workflow
1. Work in small, ordered steps. After each step: run `npm run typecheck`, report what was completed and what's next.
2. If anything errors, fix the root cause before moving on. Don't silence errors (`@ts-ignore`, `--legacy-peer-deps`) without saying why.
3. Expo APIs change each SDK — check versioned docs (`https://docs.expo.dev/versions/v57.0.0/`) rather than memory.
4. Commits: conventional (`feat:`, `fix:`, `chore:`, `test:`), only when asked.

## Gotchas
- `react-native-plaid-link-sdk` is native code not in Expo Go. Importing it requires a dev build (`npx expo run:android` / `eas build --profile development`). Keep Plaid imports lazy until then.
- `@stripe/stripe-react-native` is in Expo Go; its config plugin needs an options object in `app.json` (already set).
- Supabase auth in RN: `detectSessionInUrl: false`, AsyncStorage persistence, and start/stop auto-refresh on `AppState` changes (done in `lib/supabase.ts`).
- Windows dev machine: Bash is Git Bash; route-group folders contain parentheses — quote paths.

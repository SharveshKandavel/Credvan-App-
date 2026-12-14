# Credvan

Earned wage access app: workers get part of their earned pay before payday.

> Status: pre-funding build (Dec 2026 – Jan 2027). Stack decision pending.

## Repo layout (planned)

```
/app        Mobile app (iOS or cross-platform: TBD)
/backend    API, payout and payday jobs
/docs       Architecture, decisions (ADRs), gaps list
```

## Getting started

1. Clone the repo.
2. Copy `.env.example` to `.env` and fill in sandbox keys. Never commit `.env`.
3. Setup steps for the app and backend will be added once the stack is chosen.

## Rules

- No direct pushes to `main`. Open a pull request.
- CI must pass before merging (secret scan runs on every push and PR).
- Sandbox keys only in development. Production keys never leave the secrets manager.

## Partners (sandbox)

| Partner | Purpose | Status |
|---|---|---|
| Payroll data API | Read hours and earnings | Choosing: Finch (employer-connected) vs Argyle / Pinwheel (worker-connected) |
| Bank / payouts | Send advances, collect repayment | TBD |
| Identity (KYC) | Verify users | TBD |

## Team

- CTO: Sharvesh

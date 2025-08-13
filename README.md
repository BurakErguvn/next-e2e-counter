# Sui Counter DApp (Move + Next.js)

English | [Türkçe](./README.tr.md)

## Overview

A minimal full‑stack example that pairs a Sui Move on‑chain `Counter` module with a React / Next.js 14 frontend (App Router + Tailwind). The Move package defines a shared `Counter` object and admin operations; the frontend lets users connect a Sui wallet, create counters, list / select locally stored counter object IDs, and invoke increment / decrement / reset / set value transactions.

## Repository Structure

```
move/counter/        # Move package (on‑chain logic)
src/                 # Next.js web UI
  app/               # App Router pages
  components/        # React UI components
  hooks/             # Custom React hooks (Sui interactions)
  constants/         # Configuration (package id, etc.)
  types/             # TypeScript types
```

## Tech Stack

- Move (Sui) smart contract
- Next.js 14 (App Router)
- React 18 + TypeScript
- @mysten/dapp-kit & @mysten/sui
- React Query (@tanstack/react-query)
- Tailwind CSS
- react-hot-toast

## Smart Contract (Move)

See detailed [docs](./move/counter/README.md) inside `move/counter/README.md` (and `README.tr.md`). Key features:

- Shared `Counter { id, owner, count }`
- Public entry functions: `create`, `increment`, `decrement`, `reset` (owner), `set_value` (owner)
- Underflow protection on decrement
- `CounterCreated` event emission
- Clean error codes (`ENotNegative`, `ENotOwner`)

## Frontend Features

- Wallet connect (Sui) via `@mysten/dapp-kit`
- Create new counters (auto‑add newly created shared object)
- Manually add existing counter object IDs (shared objects are not auto discoverable)
- Local persistence of added counters + selected counter via `localStorage`
- Increment / decrement / reset / set arbitrary value
- Basic loading state + toast notifications

## Configuration

The contract package address is imported from `src/constants/config.ts` via `COUNTER_PACKAGE_ID`. Update that constant after publishing your own package.

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Run Dev Server

```bash
npm run dev
```

Open http://localhost:3000

### 3. Build & Test Move Package

```bash
cd move/counter
sui move build
sui move test   # (uncomment / add tests in tests/ first)
```

### 4. Publish Move Package

```bash
sui client publish --gas-budget 100000000
```

Update `COUNTER_PACKAGE_ID` in the frontend after publishing.

### 5. Use the DApp

1. Connect a Sui wallet.
2. Press "Yeni Sayaç" / "Create" to create a shared counter (it will be auto added if the event is detected).
3. Or manually add an existing counter object ID.
4. Interact using provided controls.

## Environment / Tooling Notes

- Ensure the Sui CLI is installed and configured (devnet/localnet) for building & publishing the Move package.
- This example stores counter object IDs locally; a production app would index on‑chain events or query a backend service.

## Extending Ideas

- Pagination + indexing of counters via an event indexer
- Batch operations (increment_by)
- Comprehensive test suite for the Move module
- UI internationalization (i18n) toggling English/Turkish automatically
- Server components for read‑only chain queries

## License

MIT © 2025 Burak Ergüven

See [LICENSE](./LICENSE).

## Author

Burak Ergüven

---

For Turkish documentation see [README.tr.md](./README.tr.md).

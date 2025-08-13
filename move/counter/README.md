# Counter Move Module (Sui)

English | [Türkçe](./README.tr.md)

## Overview

A minimal Sui Move package that defines a shared on‑chain `Counter` object supporting creation, increment, decrement (non‑negative enforced), reset (owner only) and setting an arbitrary value (owner only). An event `CounterCreated` is emitted when a counter is created.

## Features

- Shared `Counter` object (`has key`)
- Owner gated admin ops: `reset`, `set_value`
- Safe decrement with underflow guard
- Simple event emission for indexing / off‑chain listeners
- Clear error codes

## Module Path

`counter::counter` (published at: `0xe3cd9ebdb6e22486e15322868175642a21bcbff99bb2016accc0fd74703f5f67` – adjust if you republish)

## Public Types

- `struct Counter { id: UID, owner: address, count: u64 }`
- `struct CounterCreated { counter_id: ID, owner: address }`

## Public Entry / Utility Functions

| Function                                              | Description                                              | Access          | Aborts         |
| ----------------------------------------------------- | -------------------------------------------------------- | --------------- | -------------- |
| `create(&mut TxContext)`                              | Creates a new shared counter (count = 0) and emits event | Any sender      | —              |
| `increment(&mut Counter)`                             | Increments the counter by 1                              | Anyone (shared) | —              |
| `decrement(&mut Counter)`                             | Decrements (must be > 0)                                 | Anyone (shared) | `ENotNegative` |
| `reset(&mut Counter, &mut TxContext)`                 | Resets count to 0                                        | Owner only      | `ENotOwner`    |
| `set_value(&mut Counter, value: u64, &mut TxContext)` | Sets count to arbitrary value                            | Owner only      | `ENotOwner`    |

## Error Codes

| Const          | Meaning                                  |
| -------------- | ---------------------------------------- |
| `ENotNegative` | Decrement attempted when `count == 0`    |
| `ENotOwner`    | Non‑owner attempted an owner‑only action |

## Event

| Event            | Fields                             | Trigger         |
| ---------------- | ---------------------------------- | --------------- |
| `CounterCreated` | `counter_id: ID`, `owner: address` | Inside `create` |

## Quick Start

### 1. Prerequisites

- Sui CLI installed and configured (devnet / localnet)
- Move toolchain (included with Sui)

### 2. Build

```
sui move build
```

### 3. Test (example test file scaffold exists but commented)

Uncomment and adapt `tests/counter_tests.move` then run:

```
sui move test
```

### 4. Publish

```
sui client publish --gas-budget 100000000
```

Record the published package address and (optionally) set it in `Move.toml` under `[addresses]` if different.

### 5. Interact (CLI Examples)

Assuming you stored the object ID of a created counter in `$CID`.

Create:

```
sui client call \
  --package <PACKAGE_ADDR> \
  --module counter \
  --function create \
  --gas-budget 10000000
```

Increment:

```
sui client call \
  --package <PACKAGE_ADDR> \
  --module counter \
  --function increment \
  --args $CID \
  --gas-budget 5000000
```

Decrement:

```
sui client call \
  --package <PACKAGE_ADDR> \
  --module counter \
  --function decrement \
  --args $CID \
  --gas-budget 5000000
```

Reset (must be owner):

```
sui client call \
  --package <PACKAGE_ADDR> \
  --module counter \
  --function reset \
  --args $CID \
  --gas-budget 5000000
```

Set value (owner):

```
sui client call \
  --package <PACKAGE_ADDR> \
  --module counter \
  --function set_value \
  --args $CID 42 \
  --gas-budget 5000000
```

### 6. Querying the Counter

```
sui client object $CID
```

Look for the `count` field.

## Indexing the Event

Subscribe off‑chain to `CounterCreated` events via Sui's event stream to index newly created counters.

## Development Notes

- The module uses a shared object so anyone can increment/decrement by design. Restricting those would require capability gating or making it non‑shared and transferring.
- Owner checks rely on the `sender` at time of call for `reset` and `set_value`.

## Extending

Ideas:

- Add `increment_by(u64)` with overflow checking
- Track last updated timestamp (needs `Clock`)
- Emit events for all state changes

## License

This project is licensed under the MIT License - see [LICENSE](./LICENSE).

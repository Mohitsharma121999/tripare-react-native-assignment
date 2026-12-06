# Technical decisions

## State management — Zustand

**Choice:** Zustand for normalized `breedsById` / `groupsById` and filter state.

**Why:** The dataset is medium-sized (~283 entities) with frequent UI filter updates. Zustand avoids boilerplate, supports selective subscriptions (important for FlashList rows), and works well alongside TanStack Query for server/sync state. Redux Toolkit would be heavier for this scope; Context+Reducer would re-render too broadly.

## Persistence — AsyncStorage (JSON blobs)

**Choice:** AsyncStorage with versioned keys, documented logical schema equivalent to SQLite.

**Why:** Bare React Native assignment targets must run without extra native linking friction. AsyncStorage is sufficient for ~300 JSON documents (~2–3 MB). For a production v2 we would migrate to SQLite (`react-native-quick-sqlite`) using the same schema:

```sql
CREATE TABLE breeds (id TEXT PRIMARY KEY, json TEXT NOT NULL);
CREATE TABLE groups (id TEXT PRIMARY KEY, json TEXT NOT NULL);
CREATE TABLE sync_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
```

## API layer — TanStack Query + custom fetch

**Choice:** TanStack Query for sync lifecycle; `fetchWithRetry` with exponential backoff in `apiClient`.

**Why:** Built-in stale times, refetch integration with pull-to-refresh, and testable plain fetch functions for pagination merge (`fetchAllBreedsPaginated`).

**Pagination:** Pages fetched in parallel after page 1 discovers `meta.pagination.last` (6 pages at size 48). Results deduped by `id` and sorted by name.

## List virtualization — FlashList

**Choice:** `@shopify/flash-list` with flattened section headers.

**Why:** Sustained scroll performance on Android/iOS with heterogeneous rows (section header vs breed card).

### Payload richness vs row count (explicit trade-off)

The assignment calls out **283 records at 60fps**, but each breed carries nested traits, coat, origin, and up to nine images. We optimize by:

1. Storing full documents locally (offline requirement) but **rendering minimal fields** in list cells.
2. Using **thumb** URLs only in the list; deferring medium/large to the gallery.
3. Accepting higher **memory per entity** in the JS heap while keeping **per-frame work low** (memoized cards, two text lines, one small image).

So performance work targets **lean row render**, not shrinking the canonical breed payload.

## Images

**Choice:** Cache thumbs via `Image.prefetch` with an AsyncStorage index and FIFO eviction (`IMAGE_CACHE_MAX_THUMBS`, default 120).

**Why:** No extra native image library required; bounded cache respects storage constraints from the brief.

## Navigation — React Navigation 7

Type-safe `RootStackParamList`; native stack for standard header on details.

## Size buckets

Derived from max weight (kg): `<10` small, `<25` medium, `<45` large, else giant. Documented in `sizeCalculator.ts` for filter consistency.

## Environment

Defaults in `src/config/env.ts` mirror `.env.example`. Copy `.env.example` to `.env` for documentation; wire `react-native-config` if you need runtime overrides in CI.
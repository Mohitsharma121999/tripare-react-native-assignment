# Architecture

## Overview

Tripare Dog Breeds is an offline-first React Native client for the [Dog API v2](https://dogapi.dog/docs/api-v2). The app hydrates UI state from on-device storage on launch, synchronizes six paginated breed pages (48 records each, 283 total) plus nine breed groups when the network is available, and keeps the breed explorer usable with cached data when sync fails.

State is split by responsibility: **Zustand** holds normalized breeds/groups and filter UI state; **TanStack Query** orchestrates sync scheduling, staleness, and pull-to-refresh; **AsyncStorage** persists normalized payloads and sync metadata. Screens read through hooks (`useBreeds`, `useFilteredBreedList`) so list virtualization is not tied to fetch logic.

## Data flow

```mermaid
flowchart LR
  API[Dog API v2] -->|6 pages + groups| Sync[syncService]
  Sync --> DB[(AsyncStorage)]
  Sync --> Store[Zustand stores]
  DB -->|hydrate on launch| Store
  Store --> Hooks[useBreeds / filters]
  Hooks --> UI[Breed list & details]
  Net[NetInfo] -->|online| Sync
  UI -->|pull-to-refresh| Sync
```

## Layering

| Layer | Responsibility |
| --- | --- |
| `services/api` | JSON:API fetch, pagination merge, exponential backoff |
| `services/database` | Persistence schema (logical SQLite mapping) |
| `services/sync` | Hydration, full sync, per-breed refresh, connectivity listener |
| `services/cache` | Thumbnail prefetch + LRU cap for list images |
| `store` | Normalized `breedsById`, `groupsById`, filters, sync flags |
| `screens` | Navigation surfaces, error boundaries, FlashList |
| `utils` | Filtering, size bands, formatting |

## Breed list performance model

The list renders **~283 rows**, but each row references a **rich breed document** (traits, coat, origin, nested images). To keep scroll smooth:

- **FlashList** with separate item types (`header` vs `breed`) and `estimatedItemSize`
- **Thumb-only** image URLs in the list; medium/large fetched on the gallery tab
- **Client-side filtering** over an in-memory array after normalized load (no refetch per keystroke)
- **Debounced search** (300ms) to reduce filter recomputation

See `DECISIONS.md` for the explicit payload-vs-row-count trade-off.

## Navigation

React Navigation native stack:

- `BreedList` → grouped, virtualized explorer
- `BreedDetails` → tabbed Overview / Traits / Gallery

Type definitions live in `src/navigation/types.ts`.

## Error handling

`FeatureErrorBoundary` wraps the list and detail flows. Sync errors surface as a banner while cached breeds remain visible (partial failure path in `syncService`).
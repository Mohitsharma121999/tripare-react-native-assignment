# tripare-dog-breeds

Production-oriented **Dog Breed Explorer** for the Tripare AI React Native assessment. Browse 283 breeds with offline cache, multi-criteria filters, grouped list, and tabbed breed details (overview, trait scales, attributed gallery).

## Quick start

```bash
npm install
cp .env.example .env   # optional; defaults work without edits
npm run ios            # or: npm run android
npm start              # Metro, separate terminal if needed
```

First launch performs a network sync (6× paginated breed requests + groups). Subsequent launches read cache first, then refresh in the background.

```bash
npm test
```

## Architecture overview

The client follows an **offline-first** path: **Dog API v2** → **sync layer** (parallel pagination merge, retry/backoff) → **AsyncStorage** → **Zustand** normalized stores → **FlashList** UI. `NetInfo` triggers background sync when connectivity returns; banners communicate offline mode, sync progress, and partial failures.

```mermaid
flowchart LR
  API[Dog API v2] --> Sync[syncService]
  Sync --> Cache[(AsyncStorage)]
  Cache --> Store[Zustand]
  Store --> UI[Screens]
```

Deeper design: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

## Key technical decisions

| Topic | Choice |
| --- | --- |
| State | **Zustand** — normalized breeds/groups, minimal list re-renders |
| Persistence | **AsyncStorage** (logical SQLite schema in docs) |
| Server state | **TanStack Query** — sync scheduling + pull-to-refresh |
| Offline sync | Hydrate on launch; `syncAll` merges pages; cached UI on error |
| List perf | **FlashList**, thumb images, debounced search |

Rationale: [docs/DECISIONS.md](docs/DECISIONS.md)

## Features

- Debounced search on `name` and `other_names`
- Filters: group, size band, coat length, hypoallergenic, trait minimums
- Section headers by breed group
- Pull-to-refresh, last-synced label, offline/error banners
- Detail tabs: overview, visual trait scales, swipe gallery with attribution

## Project layout

```
src/
  components/       # BreedCard, SearchBar, FilterModal, banners
  screens/          # Breed list & detail tabs
  services/         # API, database, sync, image cache
  store/            # Zustand
  hooks/            # useBreeds, debounce, network
  utils/            # filters, size bands, formatters
  __tests__/        # Jest unit tests
docs/               # ARCHITECTURE, DECISIONS, PERFORMANCE
```

## Performance report

Bundle analysis commands, FPS/memory capture steps: [docs/PERFORMANCE.md](docs/PERFORMANCE.md)

After running the app, add screenshots under `docs/screenshots/`:

- Breed list (light & dark)
- Filters applied
- Detail traits & gallery
- Offline banner

## API

- Base URL: `https://dogapi.dog/api/v2` (no API key)
- Endpoints used: `GET /breeds` (paginated), `GET /breeds/:id`, `GET /groups`

## License

MIT (assignment submission).
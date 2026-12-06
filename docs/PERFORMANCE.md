# Performance report

> Run the steps below on your machine to refresh numbers after dependency updates. Values in **italics* are placeholders until you capture local profiler output.

## Targets (from brief)

| Metric | Target | Notes |
| --- | --- | --- |
| Initial interactive | < 3s | With warm cache; first cold sync depends on network |
| List scroll | 60 FPS sustained | FlashList + thumb-only cells |
| Memory | < 150 MB | *Capture via Xcode Instruments / Android Profiler* |

## Bundle size

Generate a production bundle analysis:

```bash
npx react-native bundle \
  --platform ios \
  --dev false \
  --entry-file index.js \
  --bundle-output /tmp/main.jsbundle \
  --assets-dest /tmp/rn-assets
ls -lh /tmp/main.jsbundle
```

| Chunk | *Size (example)* |
| --- | --- |
| `main.jsbundle` (iOS, minified) | *~1.8–2.5 MB* |
| Hermes bytecode (if enabled) | *platform default* |

Largest dependencies: `react-native`, `@shopify/flash-list`, `@tanstack/react-query`, navigation.

## List scroll / FPS

1. Enable **Perf Monitor** in the RN dev menu (`Show Perf Monitor`).
2. Scroll the full breed list for ~30s after initial sync.
3. *Record: JS FPS ___ / UI FPS ___*

**Optimizations applied**

- FlashList `getItemType` for headers vs breeds
- `React.memo` on `BreedCard`
- Debounced search (300ms)
- Parallel pagination fetch (6 requests)

## Memory during scroll

**iOS:** Xcode → Instruments → Allocations → exercise list scroll.

**Android:** Android Studio → Profiler → Memory.

*Screenshot: attach `docs/screenshots/memory-scroll.png` when captured.*

Expected profile: heap holds full breed array (~283 documents) plus image decode buffers for visible thumbs; bounded by prefetch cap.

## Image cache

- List: `thumb` variant only
- Gallery: prefetch `medium` on slide
- Max tracked prefetches: `IMAGE_CACHE_MAX_THUMBS` (default 120)

## Profiler screenshot checklist

- [ ] Full 283-breed list visible after sync
- [ ] Perf Monitor during fast scroll
- [ ] Memory graph plateau < 150 MB
- [ ] Bundle `ls -lh` output pasted above
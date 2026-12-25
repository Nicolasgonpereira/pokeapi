# Design System — Pokédex Atlas

## Concept & Direction

**Naturalist Field Atlas & Precision Pokédex**: archival specimen plates, crisp typographic index instruments, and pigment-calibrated type tokens replace generic glossy cards and cluttered wiki layouts. Designed to present the maximum canonical PokéAPI v2 dataset with speed, clarity, and restraint across both desktop and mobile viewports.

## Colors

Two themes driven by `[data-theme]` on `<html>` with an inline anti-FOUC initialization script in `app/layout.tsx` honoring `localStorage.getItem('pokedex-theme')` and `prefers-color-scheme`:

| Token | Light Atlas (default) | Dark Observatory | Usage |
|---|---|---|---|
| `--bg` | `#f6f4ee` | `#0d1017` | Page canvas |
| `--bg-elevated` | `#fbfaf6` | `#111620` | Recessed items inside sections (no nested borders) |
| `--surface` | `#ffffff` | `#151a24` | Primary cards, panels, header controls |
| `--surface-muted` | `#efece3` | `#1c2331` | Subtle chips, inactive badges, stat tracks |
| `--surface-hover` | `#f3f0e8` | `#21293a` | Interactive hover states |
| `--border` | `#e4dfd3` | `#252d3d` | Hairline outer dividers |
| `--border-strong` | `#cfc7b4` | `#37435a` | Emphasis borders & table headers |
| `--ink` | `#14171f` | `#f3f4f6` | Primary text |
| `--ink-secondary` | `#434c5c` | `#cbd5e1` | Body & secondary labels |
| `--ink-muted` | `#5c6575` | `#9aa4b4` | Captions, placeholders, metadata |
| `--accent` | `#d62828` | `#ef4444` | Pokédex signal vermilion |
| `--accent-hover` | `#b81f1f` | `#dc2626` | Primary button hover |
| `--accent-soft` | `#fce8e8` | `rgba(239, 68, 68, 0.16)` | Active/selected highlights |

### 18 Elemental Type Pigments (WCAG AA >= 4.9:1)

| Type | Pigment | Foreground | Type | Pigment | Foreground |
|---|---|---|---|---|---|
| Normal | `#6d6d4e` | `#ffffff` | Flying | `#a5b4fc` | `#14171f` |
| Fire | `#c2410c` | `#ffffff` | Psychic | `#be185d` | `#ffffff` |
| Water | `#1d4ed8` | `#ffffff` | Bug | `#4d7c0f` | `#ffffff` |
| Electric | `#f5c400` | `#14171f` | Rock | `#78716c` | `#ffffff` |
| Grass | `#15803d` | `#ffffff` | Ghost | `#4c1d95` | `#ffffff` |
| Ice | `#7dd3fc` | `#0f172a` | Dragon | `#4338ca` | `#ffffff` |
| Fighting | `#b91c1c` | `#ffffff` | Dark | `#374151` | `#ffffff` |
| Poison | `#7e22ce` | `#ffffff` | Steel | `#cbd5e1` | `#0f172a` |
| Ground | `#d4a359` | `#14171f` | Fairy | `#f9a8d4` | `#1f1220` |

## Typography

Loaded via `next/font/google`:
- **Display (`--font-display`)**: `Bricolage Grotesque` (500–800) for masthead titles, specimen names, section headings.
- **Body & UI (`--font-body`)**: `Figtree` (400–700) for descriptions, controls, badges, and tables.
- **Data & Measurements (`--font-mono`)**: `JetBrains Mono` (500–700) with `tabular-nums` for National Dex IDs, BST totals, stat ranges, heights, weights, and game versions.

## Components

- **SiteHeader**: sticky top navigation with Pokédex Atlas brand, Aleatório shortcut, Comparar drawer button with count badge (muted at `0`), and Light/Dark theme toggle.
- **CatalogExplorer**: masthead, search bar (`Buscar nome ou #ID...`), sort selector with custom chevron, Shiny toggle, dual-type filter strip, Gen I–IX strip, active removable filter pills, URL-synced query params, skeleton states, and direct browser pagination.
- **PokemonCard**: archival specimen plate with radial pigment wash, Dex `#ID`, watermark, official/shiny artwork fallback chain, name, type badges, BST total, and quick compare toggle.
- **TypeBadge & TypeIcon**: 18 custom geometric SVG glyphs and accessible high-contrast type pills (`sm`, `md`, `lg`) with zero emojis.
- **CompareDrawer**: slide-over drawer with body scroll lock comparing up to 2 Pokémon side-by-side (artwork, types, stat delta bars, total BST delta, dimensions, abilities).
- **PokemonDossierClient**: 6-tab specimen dossier (`Geral`, `Atributos`, `Evolução`, `Golpes`, `Encontros`, `Sprites`) with URL-hash deep linking, artwork switcher (Oficial, Shiny, HOME 3D, Animado), cry audio player with unmount cleanup, and PT-BR taxonomy/flavor timeline (4×2 grid).
- **StatRadarChart**: crisp geometric 6-axis SVG radar chart with accessible `<title>` and tabular values.
- **DossierEvolutionTab**: linear chain and branching 4×2 / 2×4 grid (4+ children, e.g. Eevee) with rotating connector arrow, humanized PT-BR triggers, and varieties/forms switcher.
- **DossierMovesTab**: filterable move table prioritizing `level-up` per version group with lazy-loaded `/move/{name}` detail expansion.
- **DossierBreedingEncountersTab**: egg groups, hatch steps, gender bar (with Genderless handling), capture/happiness/growth stats, and lazy-loaded PT-BR wild encounters grouped by version.
- **Grammar rules**: no nested bordered cards (inner items use `--bg-elevated` tint), radial plate framing via `color-mix()`, responsive grid (`4 → 3 → 2 → 1` columns).

## Vercel Free Performance Architecture

- **Zero Data Cache bloat**: all server fetches in `app/lib/pokeapi.server.ts` use `cache: 'no-store'` with concurrency-limited parallel mapping (`limit = 10`) and `Promise.allSettled` resilience.
- **Zero Image Optimization quota burn**: `next.config.mjs` sets `images: { unoptimized: true }` and renders PokéAPI sprites straight from GitHub/Fastly CDN via `<img>` with fallback chains.
- **Zero Serverless waste on client interactions**: search, dual-type intersection, generation filters, sorting, move detail expansion, wild encounters, and comparison run directly from the browser against PokéAPI v2 (CORS-enabled), backed by a bounded in-memory LRU cache (`max = 200`) and a 1-hour `sessionStorage` index cache.
- **Zero MUI runtime overhead**: removed `@mui/material` runtime dependencies from `app/` in favor of lean CSS tokens and native semantic HTML.

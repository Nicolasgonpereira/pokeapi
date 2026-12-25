# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Pokémon players, collectors, competitive battlers, and curious fans who want to inspect, filter, compare, and explore deep canonical data from PokéAPI v2 in Portuguese (PT-BR) without slow client waterfalls or cluttered wiki layouts.

## Product Purpose

Deliver a fast, elegant, encyclopedic Pokédex ("Pokédex Atlas") powered by PokéAPI v2 that exposes the richest possible dataset for every Pokémon—artwork, sprites, cries, lore, physical metrics, abilities, held items, base stats with radar and Lv. 50/100 calculators, full dual-type defensive and offensive matchup matrices, complete branching evolution chains, varieties/forms, moves with lazy-loaded details, breeding stats, wild encounters, and side-by-side comparison.

## Positioning

A hybrid SSR + client architecture tuned specifically for Vercel Free: initial catalog pages and full Pokémon dossiers render on the server with `cache: 'no-store'` (zero Vercel Data Cache bloat) and `images: { unoptimized: true }` (zero Vercel Image Optimization quota consumption), while interactive search, multi-type/generation filters, move details, encounters, and comparisons call PokéAPI v2 directly from the browser with a bounded in-memory LRU and sessionStorage index cache.

## Operating Context

Used on desktop and mobile browsers in both daylight and low-light sessions (light and dark themes). Hosted on Vercel Free tier with Node.js 24.x and Next.js 16 App Router.

## Capabilities and Constraints

- Full PokéAPI v2 coverage: catalog of 1,300+ Pokémon/forms, search by name or National Dex ID, dual-type filtering, Gen I–IX filtering, sorting, shiny preview toggle, random Pokémon shortcut, side-by-side 2-Pokémon comparison drawer, and full 6-tab specimen dossier (`/pokemon/[id]`).
- Must stay lean on Vercel Free: no unbounded server cache, no Next.js Image Optimization proxy usage (`unoptimized: true`), direct browser CORS fetches to PokéAPI v2 for client-side exploration.
- Interface language: Portuguese (PT-BR) with canonical Pokémon names and graceful fallback when PokéAPI lacks PT-BR translations.
- Preserve existing assets (`public/pokedexlogo.png`, `public/pokebola.webp`) where appropriate and keep author credit: `Nicolas Gonçalves Pereira`.
- Zero emojis as UI icons; accessible contrast (WCAG AA >= 4.5:1), keyboard navigation, and reduced-motion support.

## Brand Commitments

- Name: Pokédex Atlas
- Author credit preserved: Nicolas Gonçalves Pereira · PokéAPI v2
- Existing local assets: `/pokedexlogo.png`, `/pokebola.webp`

## Evidence on Hand

- Live data source: PokéAPI v2 (`https://pokeapi.co/api/v2/`) and GitHub raw sprites (`https://raw.githubusercontent.com/PokeAPI/sprites/`).
- Local static assets: `public/pokedexlogo.png`, `public/pokebola.webp`.
- Existing repo: Next.js 16.5.3, React 19.3.1, TypeScript 5.9.3, ESLint 9.

## Product Principles

1. **Data richness without clutter**: organize dense encyclopedic specs into crisp tabs, scannable tables, and visual charts so information breathes.
2. **Instant first paint, zero quota waste**: SSR for SEO and immediate content, direct browser calls for interactive exploration, unoptimized CDN sprites.
3. **Truthful accuracy**: calculate dual-type matchups, stat ranges (including Shedinja HP=1), evolution triggers, and genderless ratios directly from canonical API data.
4. **Accessible precision**: high-contrast type badges, tabular numerals for stats/IDs, clear focus states, and full mobile responsiveness.

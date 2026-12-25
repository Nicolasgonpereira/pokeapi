---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["app/pokemon/[id]/page.tsx"]
---

# Surface Brief — Pokédex Atlas

- Scope: `app/page.tsx`, `app/pokemon/[id]/page.tsx`, shared shell and components
- Mode: `operate`
- Audience: Pokémon players, collectors, competitive battlers, and fans (PT-BR)
- Job: Browse, filter, compare, and inspect complete canonical PokéAPI v2 data fast on Vercel Free
- Proof: Real live PokéAPI v2 data across catalog (1,300+ entries) and 6-tab specimen dossier
- Constraints: Zero Vercel Data Cache bloat (`cache: 'no-store'`), `images: { unoptimized: true }`, direct browser PokéAPI fetches for client filters/details, PT-BR UI, preserve `/pokedexlogo.png`, `/pokebola.webp`, and author credit `Nicolas Gonçalves Pereira`

## Direction contract

- **THESIS:** Naturalist Field Atlas & Precision Pokédex — warm archival specimen plates and crisp typographic index instruments replace generic glossy/neon Pokédex grids and wiki walls.
- **OWN-WORLD:** Light Atlas default (`#F6F4EE` alabaster ground, `#FFFFFF` specimen plates, `#E4DFD3` hairline rules, `#14171F` obsidian ink, `#D62828` Pokédex signal vermilion) with Dark Observatory toggle (`#0D1017` slate ground, `#151A24` plates, `#252D3D` borders, `#F3F4F6` ivory ink, `#EF4444` vermilion), `Bricolage Grotesque` display, `Figtree` UI body, `JetBrains Mono` tabular Dex IDs/stats, and 18 pigment-calibrated accessible type tokens with custom geometric SVG icons.
- **STORY:** Visitor lands on an instant SSR catalog of 24 specimens, narrows 1,300+ entries via search, dual-type, generation, and sort controls, compares two Pokémon side-by-side in a drawer, and opens full 6-tab dossiers (lore, stats/radar/calculator/type matrix, branching evolution/forms, lazy moves, breeding/encounters, sprites) with audio cries.
- **FIRST VIEWPORT:** Sticky precision header with Pokédex Atlas brand, search/compare/random/theme controls; compact masthead with headline and inline search + filter bar above a responsive specimen grid already filled with SSR artwork cards.
- **FORM:** Field Atlas Specimen Grid + 6-Tab Specimen Dossier; seed: none (pinned) — user requested an autonomous revitalized, elegant Pokédex displaying maximum PokéAPI v2 info without interactive prompts.
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

import {
  ALL_TYPES,
  cleanFlavorText,
  extractIdFromUrl,
  formatSlug,
  getOfficialArtworkUrl,
} from './pokemon-meta';
import type {
  EncounterGroup,
  MoveDetail,
  PokemonIndexItem,
  PokemonStat,
  PokemonSummary,
  PokemonTypeName,
} from './types';

const API_BASE = 'https://pokeapi.co/api/v2';
const INDEX_CACHE_KEY = 'pokedex-atlas-index-v1';
const INDEX_TTL_MS = 60 * 60 * 1000; // 1 hour
const MAX_LRU_ENTRIES = 200;

class BoundedCache<T> {
  private map = new Map<string, T>();
  constructor(private readonly maxSize: number) {}

  get(key: string): T | undefined {
    const val = this.map.get(key);
    if (val === undefined) return undefined;
    // Refresh insertion order
    this.map.delete(key);
    this.map.set(key, val);
    return val;
  }

  set(key: string, value: T): void {
    if (this.map.has(key)) {
      this.map.delete(key);
    } else if (this.map.size >= this.maxSize) {
      const oldestKey = this.map.keys().next().value;
      if (oldestKey !== undefined) this.map.delete(oldestKey);
    }
    this.map.set(key, value);
  }
}

const summaryCache = new BoundedCache<PokemonSummary>(MAX_LRU_ENTRIES);
const moveCache = new BoundedCache<MoveDetail>(MAX_LRU_ENTRIES);
const typeIdsCache = new BoundedCache<Set<number>>(30);
const encountersCache = new BoundedCache<EncounterGroup[]>(60);
let memoryIndexCache: PokemonIndexItem[] | null = null;

const STAT_KEYS = new Set<PokemonStat['key']>([
  'hp',
  'attack',
  'defense',
  'special-attack',
  'special-defense',
  'speed',
]);

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal, headers: { Accept: 'application/json' } });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ao consultar PokéAPI`);
  }
  return (await res.json()) as T;
}

export async function getAllPokemonIndex(): Promise<PokemonIndexItem[]> {
  if (memoryIndexCache) return memoryIndexCache;

  if (typeof window !== 'undefined') {
    try {
      const stored = window.sessionStorage.getItem(INDEX_CACHE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as { ts: number; items: PokemonIndexItem[] };
        if (Date.now() - parsed.ts < INDEX_TTL_MS && Array.isArray(parsed.items)) {
          memoryIndexCache = parsed.items;
          return parsed.items;
        }
      }
    } catch {
      // Ignore storage errors
    }
  }

  const data = await fetchJson<{ results: Array<{ name: string; url: string }> }>(
    `${API_BASE}/pokemon?limit=100000&offset=0`
  );

  const items: PokemonIndexItem[] = data.results
    .map((r) => ({
      id: extractIdFromUrl(r.url),
      name: r.name,
      url: r.url,
    }))
    .filter((item) => item.id > 0);

  memoryIndexCache = items;

  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.setItem(
        INDEX_CACHE_KEY,
        JSON.stringify({ ts: Date.now(), items })
      );
    } catch {
      // Quota exceeded or disabled storage
    }
  }

  return items;
}

export async function getPokemonIdsByType(type: PokemonTypeName): Promise<Set<number>> {
  const cached = typeIdsCache.get(type);
  if (cached) return cached;

  const data = await fetchJson<{
    pokemon: Array<{ pokemon: { name: string; url: string } }>;
  }>(`${API_BASE}/type/${type}`);

  const ids = new Set<number>();
  for (const entry of data.pokemon) {
    const id = extractIdFromUrl(entry.pokemon.url);
    if (id > 0) ids.add(id);
  }
  typeIdsCache.set(type, ids);
  return ids;
}

interface ClientRawPokemon {
  id: number;
  name: string;
  height: number;
  weight: number;
  types: Array<{ slot: number; type: { name: string } }>;
  stats: Array<{ base_stat: number; effort: number; stat: { name: string } }>;
  abilities: Array<{ ability: { name: string } }>;
  sprites: {
    front_default?: string | null;
    front_shiny?: string | null;
    other?: {
      'official-artwork'?: { front_default?: string | null; front_shiny?: string | null };
      home?: { front_default?: string | null; front_shiny?: string | null };
    };
  };
}

function mapClientSummary(raw: ClientRawPokemon): PokemonSummary {
  const stats: PokemonStat[] = raw.stats
    .filter((s) => STAT_KEYS.has(s.stat.name as PokemonStat['key']))
    .map((s) => ({
      key: s.stat.name as PokemonStat['key'],
      baseStat: s.base_stat,
      effort: s.effort,
    }));
  const bst = stats.reduce((acc, s) => acc + s.baseStat, 0);
  const types = [...raw.types]
    .sort((a, b) => a.slot - b.slot)
    .map((t) => t.type.name)
    .filter((name): name is PokemonTypeName => ALL_TYPES.includes(name as PokemonTypeName));

  return {
    id: raw.id,
    name: raw.name,
    displayName: formatSlug(raw.name),
    types,
    artwork:
      raw.sprites.other?.['official-artwork']?.front_default ||
      raw.sprites.other?.home?.front_default ||
      raw.sprites.front_default ||
      getOfficialArtworkUrl(raw.id),
    artworkShiny:
      raw.sprites.other?.['official-artwork']?.front_shiny ||
      raw.sprites.other?.home?.front_shiny ||
      raw.sprites.front_shiny ||
      null,
    spriteDefault: raw.sprites.front_default || null,
    bst,
    height: raw.height,
    weight: raw.weight,
    abilities: raw.abilities.map((a) => formatSlug(a.ability.name)),
    stats,
  };
}

export function seedSummaryCache(summaries: PokemonSummary[]): void {
  for (const s of summaries) {
    summaryCache.set(String(s.id), s);
    summaryCache.set(s.name, s);
  }
}

export async function getPokemonSummary(
  nameOrId: string | number,
  signal?: AbortSignal
): Promise<PokemonSummary> {
  const key = String(nameOrId).toLowerCase();
  const cached = summaryCache.get(key);
  if (cached) return cached;

  const raw = await fetchJson<ClientRawPokemon>(`${API_BASE}/pokemon/${key}`, signal);
  const summary = mapClientSummary(raw);
  summaryCache.set(String(summary.id), summary);
  summaryCache.set(summary.name, summary);
  return summary;
}

export async function getPokemonSummariesBatch(
  namesOrIds: Array<string | number>,
  concurrency = 8,
  signal?: AbortSignal
): Promise<PokemonSummary[]> {
  const results: Array<PokemonSummary | null> = new Array(namesOrIds.length).fill(null);
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < namesOrIds.length) {
      if (signal?.aborted) return;
      const idx = nextIndex++;
      try {
        results[idx] = await getPokemonSummary(namesOrIds[idx], signal);
      } catch {
        results[idx] = null;
      }
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, namesOrIds.length) }, () =>
    worker()
  );
  await Promise.all(workers);
  return results.filter((item): item is PokemonSummary => item !== null);
}

export async function getMoveDetail(urlOrName: string): Promise<MoveDetail> {
  const cached = moveCache.get(urlOrName);
  if (cached) return cached;

  const targetUrl = urlOrName.startsWith('http')
    ? urlOrName
    : `${API_BASE}/move/${encodeURIComponent(urlOrName)}`;

  const raw = await fetchJson<{
    name: string;
    type: { name: string };
    damage_class: { name: string };
    power: number | null;
    accuracy: number | null;
    pp: number | null;
    priority: number;
    effect_chance: number | null;
    effect_entries: Array<{ effect: string; short_effect: string; language: { name: string } }>;
    flavor_text_entries: Array<{ flavor_text: string; language: { name: string } }>;
  }>(targetUrl);

  const enEffect = raw.effect_entries.find((e) => e.language.name === 'en');
  const enFlavor = raw.flavor_text_entries.find((e) => e.language.name === 'en');
  const rawDesc =
    enEffect?.short_effect || enEffect?.effect || enFlavor?.flavor_text || 'Sem descrição.';
  const resolvedEffect = cleanFlavorText(
    rawDesc.replace(/\$effect_chance/g, String(raw.effect_chance ?? ''))
  );

  const moveType = ALL_TYPES.includes(raw.type.name as PokemonTypeName)
    ? (raw.type.name as PokemonTypeName)
    : 'normal';

  const detail: MoveDetail = {
    name: raw.name,
    displayName: formatSlug(raw.name),
    type: moveType,
    damageClass:
      raw.damage_class.name === 'physical' || raw.damage_class.name === 'special'
        ? raw.damage_class.name
        : 'status',
    power: raw.power,
    accuracy: raw.accuracy,
    pp: raw.pp,
    priority: raw.priority,
    effect: resolvedEffect,
    effectChance: raw.effect_chance,
  };

  moveCache.set(urlOrName, detail);
  moveCache.set(raw.name, detail);
  return detail;
}

export async function getPokemonEncounters(pokemonId: number): Promise<EncounterGroup[]> {
  const key = String(pokemonId);
  const cached = encountersCache.get(key);
  if (cached) return cached;

  const raw = await fetchJson<
    Array<{
      location_area: { name: string };
      version_details: Array<{
        version: { name: string };
        encounter_details: Array<{
          method: { name: string };
          min_level: number;
          max_level: number;
          chance: number;
        }>;
      }>;
    }>
  >(`${API_BASE}/pokemon/${pokemonId}/encounters`);

  const byVersion = new Map<string, Map<string, EncounterGroup['locations'][number]['entries']>>();

  for (const area of raw) {
    const locName = formatSlug(area.location_area.name.replace(/-area$/, ''));
    for (const vd of area.version_details) {
      const versionName = formatSlug(vd.version.name);
      if (!byVersion.has(versionName)) {
        byVersion.set(versionName, new Map());
      }
      const locMap = byVersion.get(versionName)!;
      if (!locMap.has(locName)) {
        locMap.set(locName, []);
      }
      const entries = locMap.get(locName)!;
      for (const ed of vd.encounter_details) {
        const methodKey = ed.method.name;
        const existing = entries.find(
          (e) =>
            e.method === methodKey &&
            e.minLevel === ed.min_level &&
            e.maxLevel === ed.max_level
        );
        if (existing) {
          existing.chance = Math.min(100, existing.chance + ed.chance);
        } else {
          entries.push({
            method: methodKey,
            minLevel: ed.min_level,
            maxLevel: ed.max_level,
            chance: ed.chance,
          });
        }
      }
    }
  }

  const groups: EncounterGroup[] = Array.from(byVersion.entries()).map(
    ([version, locMap]) => ({
      version,
      locations: Array.from(locMap.entries()).map(([locationName, entries]) => ({
        locationName,
        entries: entries.sort((a, b) => b.chance - a.chance),
      })),
    })
  );

  encountersCache.set(key, groups);
  return groups;
}

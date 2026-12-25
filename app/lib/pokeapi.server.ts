import 'server-only';

import {
  ALL_TYPES,
  MAX_NATIONAL_DEX_ID,
  cleanFlavorText,
  extractIdFromUrl,
  formatSlug,
  getOfficialArtworkUrl,
  humanizeEvolutionTriggers,
} from './pokemon-meta';
import type {
  AbilityDetail,
  EvolutionNode,
  FlavorEntry,
  HeldItemInfo,
  LocalizedName,
  MoveEntry,
  PokemonFullDossier,
  PokemonStat,
  PokemonSummary,
  PokemonTypeName,
  PokemonVariety,
  SpriteEntry,
  TypeMatchupSummary,
} from './types';

const API_BASE = 'https://pokeapi.co/api/v2';

const STAT_KEYS = new Set<PokemonStat['key']>([
  'hp',
  'attack',
  'defense',
  'special-attack',
  'special-defense',
  'speed',
]);

async function fetchJsonNoStore<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  mapper: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < items.length) {
      const current = nextIndex++;
      results[current] = await mapper(items[current], current);
    }
  }

  const workers = Array.from({ length: Math.min(limit, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

interface RawPokemon {
  id: number;
  name: string;
  height: number;
  weight: number;
  base_experience: number | null;
  order: number;
  location_area_encounters: string;
  types: Array<{ slot: number; type: { name: string; url: string } }>;
  stats: Array<{ base_stat: number; effort: number; stat: { name: string } }>;
  abilities: Array<{ is_hidden: boolean; slot: number; ability: { name: string; url: string } }>;
  held_items: Array<{
    item: { name: string };
    version_details: Array<{ rarity: number; version: { name: string } }>;
  }>;
  cries?: { latest?: string | null; legacy?: string | null };
  sprites: {
    front_default?: string | null;
    front_shiny?: string | null;
    back_default?: string | null;
    back_shiny?: string | null;
    front_female?: string | null;
    front_shiny_female?: string | null;
    back_female?: string | null;
    back_shiny_female?: string | null;
    other?: {
      'official-artwork'?: { front_default?: string | null; front_shiny?: string | null };
      home?: {
        front_default?: string | null;
        front_shiny?: string | null;
        front_female?: string | null;
        front_shiny_female?: string | null;
      };
      dream_world?: { front_default?: string | null; front_female?: string | null };
      showdown?: {
        front_default?: string | null;
        front_shiny?: string | null;
        back_default?: string | null;
        back_shiny?: string | null;
        front_female?: string | null;
        front_shiny_female?: string | null;
      };
    };
  };
  moves: Array<{
    move: { name: string; url: string };
    version_group_details: Array<{
      level_learned_at: number;
      move_learn_method: { name: string };
      version_group: { name: string };
    }>;
  }>;
  species: { name: string; url: string };
}

interface RawSpecies {
  id: number;
  name: string;
  capture_rate: number;
  base_happiness: number | null;
  hatch_counter: number | null;
  gender_rate: number;
  has_gender_differences: boolean;
  forms_switchable: boolean;
  is_legendary: boolean;
  is_mythical: boolean;
  is_baby: boolean;
  generation?: { name: string } | null;
  habitat?: { name: string } | null;
  shape?: { name: string } | null;
  color?: { name: string } | null;
  growth_rate?: { name: string } | null;
  egg_groups: Array<{ name: string }>;
  genera: Array<{ genus: string; language: { name: string } }>;
  flavor_text_entries: Array<{
    flavor_text: string;
    language: { name: string };
    version: { name: string };
  }>;
  names: Array<{ name: string; language: { name: string } }>;
  varieties: Array<{ is_default: boolean; pokemon: { name: string; url: string } }>;
  evolution_chain?: { url: string } | null;
}

interface RawAbility {
  name: string;
  effect_entries: Array<{
    effect: string;
    short_effect: string;
    language: { name: string };
  }>;
  flavor_text_entries: Array<{
    flavor_text: string;
    language: { name: string };
  }>;
}

interface RawType {
  name: string;
  damage_relations: {
    double_damage_from: Array<{ name: string }>;
    half_damage_from: Array<{ name: string }>;
    no_damage_from: Array<{ name: string }>;
    double_damage_to: Array<{ name: string }>;
    half_damage_to: Array<{ name: string }>;
    no_damage_to: Array<{ name: string }>;
  };
}

interface RawEvolutionChainNode {
  species: { name: string; url: string };
  evolution_details: Array<{
    trigger?: { name: string } | null;
    min_level?: number | null;
    item?: { name: string } | null;
    held_item?: { name: string } | null;
    min_happiness?: number | null;
    min_beauty?: number | null;
    min_affection?: number | null;
    time_of_day?: string;
    known_move?: { name: string } | null;
    known_move_type?: { name: string } | null;
    location?: { name: string } | null;
    gender?: number | null;
    needs_overworld_rain?: boolean;
    turn_upside_down?: boolean;
    trade_species?: { name: string } | null;
    relative_physical_stats?: number | null;
    party_species?: { name: string } | null;
    party_type?: { name: string } | null;
  }>;
  evolves_to: RawEvolutionChainNode[];
}

function normalizeTypes(rawTypes: RawPokemon['types']): PokemonTypeName[] {
  return [...rawTypes]
    .sort((a, b) => a.slot - b.slot)
    .map((t) => t.type.name)
    .filter((name): name is PokemonTypeName => ALL_TYPES.includes(name as PokemonTypeName));
}

function normalizeStats(rawStats: RawPokemon['stats']): PokemonStat[] {
  return rawStats
    .filter((s) => STAT_KEYS.has(s.stat.name as PokemonStat['key']))
    .map((s) => ({
      key: s.stat.name as PokemonStat['key'],
      baseStat: s.base_stat,
      effort: s.effort,
    }));
}

function mapSummary(raw: RawPokemon): PokemonSummary {
  const stats = normalizeStats(raw.stats);
  const bst = stats.reduce((acc, s) => acc + s.baseStat, 0);
  const artwork =
    raw.sprites.other?.['official-artwork']?.front_default ||
    raw.sprites.other?.home?.front_default ||
    raw.sprites.front_default ||
    getOfficialArtworkUrl(raw.id);

  return {
    id: raw.id,
    name: raw.name,
    displayName: formatSlug(raw.name),
    types: normalizeTypes(raw.types),
    artwork,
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

export async function getInitialCatalogPage(
  limit = 24,
  offset = 0
): Promise<{ items: PokemonSummary[]; totalCount: number }> {
  const listRes = await fetchJsonNoStore<{
    count: number;
    results: Array<{ name: string; url: string }>;
  }>(`${API_BASE}/pokemon?limit=${limit}&offset=${offset}`);

  if (!listRes || !listRes.results) {
    return { items: [], totalCount: 0 };
  }

  const settled = await mapWithConcurrency(listRes.results, 10, async (entry) => {
    const raw = await fetchJsonNoStore<RawPokemon>(entry.url);
    return raw ? mapSummary(raw) : null;
  });

  return {
    items: settled.filter((item): item is PokemonSummary => item !== null),
    totalCount: listRes.count,
  };
}

function buildEvolutionTree(node: RawEvolutionChainNode): EvolutionNode {
  const id = extractIdFromUrl(node.species.url);
  const triggerLabels = humanizeEvolutionTriggers(node.evolution_details);
  return {
    id,
    name: node.species.name,
    displayName: formatSlug(node.species.name),
    artwork: getOfficialArtworkUrl(id),
    triggers: triggerLabels.length > 0 ? [{ labels: triggerLabels }] : [],
    evolvesTo: node.evolves_to.map(buildEvolutionTree),
  };
}

function computeTypeMatchups(typeDatas: RawType[]): TypeMatchupSummary {
  const multipliers = {} as Record<PokemonTypeName, number>;
  for (const t of ALL_TYPES) {
    multipliers[t] = 1;
  }

  const offSuper = new Set<PokemonTypeName>();
  const offNotVery = new Set<PokemonTypeName>();
  const offNoEffect = new Set<PokemonTypeName>();

  for (const td of typeDatas) {
    for (const entry of td.damage_relations.double_damage_from) {
      const name = entry.name as PokemonTypeName;
      if (name in multipliers) multipliers[name] *= 2;
    }
    for (const entry of td.damage_relations.half_damage_from) {
      const name = entry.name as PokemonTypeName;
      if (name in multipliers) multipliers[name] *= 0.5;
    }
    for (const entry of td.damage_relations.no_damage_from) {
      const name = entry.name as PokemonTypeName;
      if (name in multipliers) multipliers[name] = 0;
    }
    for (const entry of td.damage_relations.double_damage_to) {
      const name = entry.name as PokemonTypeName;
      if (ALL_TYPES.includes(name)) offSuper.add(name);
    }
    for (const entry of td.damage_relations.half_damage_to) {
      const name = entry.name as PokemonTypeName;
      if (ALL_TYPES.includes(name)) offNotVery.add(name);
    }
    for (const entry of td.damage_relations.no_damage_to) {
      const name = entry.name as PokemonTypeName;
      if (ALL_TYPES.includes(name)) offNoEffect.add(name);
    }
  }

  const quadWeak: PokemonTypeName[] = [];
  const weak: PokemonTypeName[] = [];
  const neutral: PokemonTypeName[] = [];
  const resist: PokemonTypeName[] = [];
  const quadResist: PokemonTypeName[] = [];
  const immune: PokemonTypeName[] = [];

  for (const t of ALL_TYPES) {
    const m = multipliers[t];
    if (m === 0) immune.push(t);
    else if (m >= 4) quadWeak.push(t);
    else if (m === 2) weak.push(t);
    else if (m === 0.5) resist.push(t);
    else if (m <= 0.25) quadResist.push(t);
    else neutral.push(t);
  }

  return {
    defensive: { quadWeak, weak, neutral, resist, quadResist, immune, multipliers },
    offensive: {
      superEffective: ALL_TYPES.filter((t) => offSuper.has(t)),
      notVeryEffective: ALL_TYPES.filter((t) => offNotVery.has(t) && !offSuper.has(t)),
      noEffect: ALL_TYPES.filter((t) => offNoEffect.has(t) && !offSuper.has(t)),
    },
  };
}

function buildSpritesGallery(raw: RawPokemon): SpriteEntry[] {
  const entries: SpriteEntry[] = [];
  const seen = new Set<string>();

  const push = (
    key: string,
    label: string,
    url: string | null | undefined,
    category: SpriteEntry['category']
  ) => {
    if (!url || seen.has(url)) return;
    seen.add(url);
    entries.push({ key, label, url, category });
  };

  push(
    'artwork-default',
    'Arte Oficial',
    raw.sprites.other?.['official-artwork']?.front_default,
    'artwork'
  );
  push(
    'artwork-shiny',
    'Arte Oficial Shiny',
    raw.sprites.other?.['official-artwork']?.front_shiny,
    'artwork'
  );
  push('home-default', 'Pokémon HOME', raw.sprites.other?.home?.front_default, 'artwork');
  push('home-shiny', 'HOME Shiny', raw.sprites.other?.home?.front_shiny, 'artwork');
  push('home-female', 'HOME Fêmea', raw.sprites.other?.home?.front_female, 'artwork');
  push(
    'home-shiny-female',
    'HOME Shiny Fêmea',
    raw.sprites.other?.home?.front_shiny_female,
    'artwork'
  );
  push(
    'dream-world',
    'Dream World (SVG)',
    raw.sprites.other?.dream_world?.front_default,
    'artwork'
  );
  push(
    'dream-world-female',
    'Dream World Fêmea',
    raw.sprites.other?.dream_world?.front_female,
    'artwork'
  );

  push(
    'showdown-front',
    'Showdown Frente',
    raw.sprites.other?.showdown?.front_default,
    'animated'
  );
  push(
    'showdown-front-shiny',
    'Showdown Shiny',
    raw.sprites.other?.showdown?.front_shiny,
    'animated'
  );
  push(
    'showdown-back',
    'Showdown Costas',
    raw.sprites.other?.showdown?.back_default,
    'animated'
  );
  push(
    'showdown-back-shiny',
    'Showdown Costas Shiny',
    raw.sprites.other?.showdown?.back_shiny,
    'animated'
  );

  push('pixel-front', 'Pixel Frente', raw.sprites.front_default, 'pixel');
  push('pixel-front-shiny', 'Pixel Shiny', raw.sprites.front_shiny, 'pixel');
  push('pixel-back', 'Pixel Costas', raw.sprites.back_default, 'pixel');
  push('pixel-back-shiny', 'Pixel Costas Shiny', raw.sprites.back_shiny, 'pixel');
  push('pixel-female', 'Pixel Fêmea', raw.sprites.front_female, 'pixel');
  push('pixel-female-shiny', 'Pixel Fêmea Shiny', raw.sprites.front_shiny_female, 'pixel');

  return entries;
}

const LANGUAGE_LABELS: Record<string, string> = {
  ja: 'Japonês',
  'ja-Hrkt': 'Japonês (Kana)',
  fr: 'Francês',
  de: 'Alemão',
  es: 'Espanhol',
  it: 'Italiano',
  ko: 'Coreano',
  'zh-Hans': 'Chinês',
  en: 'Inglês',
};

function buildLocalizedNames(rawNames: RawSpecies['names']): LocalizedName[] {
  const wanted = ['ja', 'en', 'es', 'fr', 'de', 'ko', 'zh-Hans'];
  const result: LocalizedName[] = [];
  for (const code of wanted) {
    const found = rawNames.find((n) => n.language.name === code);
    if (found) {
      result.push({
        language: code,
        label: LANGUAGE_LABELS[code] || code,
        name: found.name,
      });
    }
  }
  return result;
}

function buildFlavorEntries(rawEntries: RawSpecies['flavor_text_entries']): FlavorEntry[] {
  const ptEntries = rawEntries.filter((e) => e.language.name === 'pt');
  const source =
    ptEntries.length > 0 ? ptEntries : rawEntries.filter((e) => e.language.name === 'en');

  const seenText = new Set<string>();
  const result: FlavorEntry[] = [];

  for (let i = source.length - 1; i >= 0; i--) {
    const entry = source[i];
    const cleaned = cleanFlavorText(entry.flavor_text);
    if (!cleaned || seenText.has(cleaned)) continue;
    seenText.add(cleaned);
    result.push({
      text: cleaned,
      version: formatSlug(entry.version.name),
    });
    if (result.length >= 8) break;
  }

  return result;
}

function buildMovesList(rawMoves: RawPokemon['moves']): {
  moves: MoveEntry[];
  availableVersionGroups: string[];
} {
  const groupSet = new Set<string>();
  const moves: MoveEntry[] = rawMoves.map((m) => {
    const details = m.version_group_details.map((d) => {
      groupSet.add(d.version_group.name);
      return {
        versionGroup: d.version_group.name,
        method: d.move_learn_method.name,
        level: d.level_learned_at,
      };
    });
    const latest = details[details.length - 1] || {
      versionGroup: 'default',
      method: 'level-up',
      level: 0,
    };
    const versionGroups = Array.from(new Set(details.map((d) => d.versionGroup)));

    return {
      name: m.move.name,
      displayName: formatSlug(m.move.name),
      url: m.move.url,
      method: latest.method,
      level: latest.level,
      versionGroup: latest.versionGroup,
      versionGroups,
      methodsByGroup: details,
    };
  });

  moves.sort((a, b) => a.level - b.level || a.displayName.localeCompare(b.displayName));

  return {
    moves,
    availableVersionGroups: Array.from(groupSet).reverse(),
  };
}

export async function getPokemonDossier(nameOrId: string): Promise<PokemonFullDossier | null> {
  const sanitized = encodeURIComponent(nameOrId.trim().toLowerCase());
  if (!sanitized) return null;

  const raw = await fetchJsonNoStore<RawPokemon>(`${API_BASE}/pokemon/${sanitized}`);
  if (!raw) return null;

  const types = normalizeTypes(raw.types);
  const stats = normalizeStats(raw.stats);
  const bst = stats.reduce((acc, s) => acc + s.baseStat, 0);

  // Wave 1: species + types + abilities in parallel
  const [speciesRaw, typeResults, abilityResults] = await Promise.all([
    fetchJsonNoStore<RawSpecies>(raw.species.url),
    Promise.allSettled(types.map((t) => fetchJsonNoStore<RawType>(`${API_BASE}/type/${t}`))),
    Promise.allSettled(raw.abilities.map((a) => fetchJsonNoStore<RawAbility>(a.ability.url))),
  ]);

  // Wave 2: evolution chain
  let evolutionChain: EvolutionNode | null = null;
  if (speciesRaw?.evolution_chain?.url) {
    const evoRaw = await fetchJsonNoStore<{ chain: RawEvolutionChainNode }>(
      speciesRaw.evolution_chain.url
    );
    if (evoRaw?.chain) {
      evolutionChain = buildEvolutionTree(evoRaw.chain);
    }
  }

  const validTypes: RawType[] = typeResults
    .filter((r): r is PromiseFulfilledResult<RawType | null> => r.status === 'fulfilled')
    .map((r) => r.value)
    .filter((t): t is RawType => t !== null);

  const abilities: AbilityDetail[] = raw.abilities
    .sort((a, b) => a.slot - b.slot)
    .map((a, idx) => {
      const settled = abilityResults[idx];
      const detail = settled?.status === 'fulfilled' ? settled.value : null;
      const enEntry =
        detail?.effect_entries.find((e) => e.language.name === 'en') || null;
      const flavorFallback =
        detail?.flavor_text_entries.find((e) => e.language.name === 'en')?.flavor_text || '';
      const effectText = cleanFlavorText(enEntry?.effect || flavorFallback || 'Sem descrição disponível na PokéAPI.');
      const shortEffect = cleanFlavorText(enEntry?.short_effect || flavorFallback || effectText);
      return {
        name: a.ability.name,
        displayName: formatSlug(a.ability.name),
        isHidden: a.is_hidden,
        slot: a.slot,
        effect: effectText,
        shortEffect,
      };
    });

  const heldItems: HeldItemInfo[] = raw.held_items.map((hi) => {
    const maxRarity = hi.version_details.reduce((acc, v) => Math.max(acc, v.rarity), 0);
    return {
      name: hi.item.name,
      displayName: formatSlug(hi.item.name),
      rarity: maxRarity,
      versions: hi.version_details.slice(0, 4).map((v) => formatSlug(v.version.name)),
    };
  });

  const varieties: PokemonVariety[] = (speciesRaw?.varieties || []).map((v) => {
    const varId = extractIdFromUrl(v.pokemon.url);
    return {
      name: v.pokemon.name,
      displayName: formatSlug(v.pokemon.name),
      id: varId,
      isDefault: v.is_default,
      artwork: getOfficialArtworkUrl(varId),
    };
  });

  const genus =
    speciesRaw?.genera.find((g) => g.language.name === 'pt')?.genus ||
    speciesRaw?.genera.find((g) => g.language.name === 'en')?.genus ||
    'Espécie Pokémon';

  const { moves, availableVersionGroups } = buildMovesList(raw.moves);

  const artwork =
    raw.sprites.other?.['official-artwork']?.front_default ||
    raw.sprites.other?.home?.front_default ||
    raw.sprites.front_default ||
    getOfficialArtworkUrl(raw.id);

  const dexId = speciesRaw?.id || raw.id;
  const isStandardDex = dexId >= 1 && dexId <= MAX_NATIONAL_DEX_ID;

  return {
    id: raw.id,
    name: raw.name,
    displayName: formatSlug(raw.name),
    types,
    height: raw.height,
    weight: raw.weight,
    baseExperience: raw.base_experience,
    order: raw.order,
    stats,
    bst,
    abilities,
    heldItems,
    cries: {
      latest: raw.cries?.latest || null,
      legacy: raw.cries?.legacy || null,
    },
    artwork,
    artworkShiny:
      raw.sprites.other?.['official-artwork']?.front_shiny ||
      raw.sprites.other?.home?.front_shiny ||
      raw.sprites.front_shiny ||
      null,
    homeDefault: raw.sprites.other?.home?.front_default || null,
    showdownDefault: raw.sprites.other?.showdown?.front_default || null,
    sprites: buildSpritesGallery(raw),
    moves,
    availableVersionGroups,
    species: {
      id: dexId,
      name: speciesRaw?.name || raw.name,
      genus,
      generation: speciesRaw?.generation?.name || '',
      habitat: speciesRaw?.habitat?.name || null,
      shape: speciesRaw?.shape?.name || null,
      color: speciesRaw?.color?.name || null,
      captureRate: speciesRaw?.capture_rate ?? 0,
      baseHappiness: speciesRaw?.base_happiness ?? null,
      growthRate: speciesRaw?.growth_rate?.name || null,
      hatchCounter: speciesRaw?.hatch_counter ?? null,
      genderRate: speciesRaw?.gender_rate ?? -1,
      eggGroups: (speciesRaw?.egg_groups || []).map((g) => g.name),
      isLegendary: Boolean(speciesRaw?.is_legendary),
      isMythical: Boolean(speciesRaw?.is_mythical),
      isBaby: Boolean(speciesRaw?.is_baby),
      hasGenderDifferences: Boolean(speciesRaw?.has_gender_differences),
      formsSwitchable: Boolean(speciesRaw?.forms_switchable),
      flavorEntries: speciesRaw ? buildFlavorEntries(speciesRaw.flavor_text_entries) : [],
      localizedNames: speciesRaw ? buildLocalizedNames(speciesRaw.names) : [],
      varieties,
      evolutionChainUrl: speciesRaw?.evolution_chain?.url || null,
    },
    evolutionChain,
    typeMatchups: computeTypeMatchups(validTypes),
    prevId: isStandardDex && dexId > 1 ? dexId - 1 : null,
    nextId: isStandardDex && dexId < MAX_NATIONAL_DEX_ID ? dexId + 1 : null,
    encountersUrl: raw.location_area_encounters,
  };
}

import type { PokemonTypeName, PokemonStat } from './types';

export interface TypeMeta {
  name: PokemonTypeName;
  labelPt: string;
  color: string;
  textColor: string;
}

export const ALL_TYPES: PokemonTypeName[] = [
  'normal',
  'fire',
  'water',
  'electric',
  'grass',
  'ice',
  'fighting',
  'poison',
  'ground',
  'flying',
  'psychic',
  'bug',
  'rock',
  'ghost',
  'dragon',
  'dark',
  'steel',
  'fairy',
];

export const TYPE_META: Record<PokemonTypeName, TypeMeta> = {
  normal: { name: 'normal', labelPt: 'Normal', color: '#6d6d4e', textColor: '#ffffff' },
  fire: { name: 'fire', labelPt: 'Fogo', color: '#c2410c', textColor: '#ffffff' },
  water: { name: 'water', labelPt: 'Água', color: '#1d4ed8', textColor: '#ffffff' },
  electric: { name: 'electric', labelPt: 'Elétrico', color: '#f5c400', textColor: '#14171f' },
  grass: { name: 'grass', labelPt: 'Planta', color: '#15803d', textColor: '#ffffff' },
  ice: { name: 'ice', labelPt: 'Gelo', color: '#7dd3fc', textColor: '#0f172a' },
  fighting: { name: 'fighting', labelPt: 'Lutador', color: '#b91c1c', textColor: '#ffffff' },
  poison: { name: 'poison', labelPt: 'Venenoso', color: '#7e22ce', textColor: '#ffffff' },
  ground: { name: 'ground', labelPt: 'Terrestre', color: '#d4a359', textColor: '#14171f' },
  flying: { name: 'flying', labelPt: 'Voador', color: '#a5b4fc', textColor: '#14171f' },
  psychic: { name: 'psychic', labelPt: 'Psíquico', color: '#be185d', textColor: '#ffffff' },
  bug: { name: 'bug', labelPt: 'Inseto', color: '#4d7c0f', textColor: '#ffffff' },
  rock: { name: 'rock', labelPt: 'Pedra', color: '#78716c', textColor: '#ffffff' },
  ghost: { name: 'ghost', labelPt: 'Fantasma', color: '#4c1d95', textColor: '#ffffff' },
  dragon: { name: 'dragon', labelPt: 'Dragão', color: '#4338ca', textColor: '#ffffff' },
  dark: { name: 'dark', labelPt: 'Sombrio', color: '#374151', textColor: '#ffffff' },
  steel: { name: 'steel', labelPt: 'Aço', color: '#cbd5e1', textColor: '#0f172a' },
  fairy: { name: 'fairy', labelPt: 'Fada', color: '#f9a8d4', textColor: '#1f1220' },
};

export interface GenerationMeta {
  id: number;
  label: string;
  region: string;
  minId: number;
  maxId: number;
}

export const GENERATIONS: GenerationMeta[] = [
  { id: 1, label: 'Gen I', region: 'Kanto', minId: 1, maxId: 151 },
  { id: 2, label: 'Gen II', region: 'Johto', minId: 152, maxId: 251 },
  { id: 3, label: 'Gen III', region: 'Hoenn', minId: 252, maxId: 386 },
  { id: 4, label: 'Gen IV', region: 'Sinnoh', minId: 387, maxId: 493 },
  { id: 5, label: 'Gen V', region: 'Unova', minId: 494, maxId: 649 },
  { id: 6, label: 'Gen VI', region: 'Kalos', minId: 650, maxId: 721 },
  { id: 7, label: 'Gen VII', region: 'Alola', minId: 722, maxId: 809 },
  { id: 8, label: 'Gen VIII', region: 'Galar / Hisui', minId: 810, maxId: 905 },
  { id: 9, label: 'Gen IX', region: 'Paldea', minId: 906, maxId: 1025 },
];

export const MAX_NATIONAL_DEX_ID = 1025;

export const STAT_META: Record<
  PokemonStat['key'],
  { labelPt: string; shortLabel: string; color: string }
> = {
  hp: { labelPt: 'HP', shortLabel: 'HP', color: '#16a34a' },
  attack: { labelPt: 'Ataque', shortLabel: 'ATK', color: '#ea580c' },
  defense: { labelPt: 'Defesa', shortLabel: 'DEF', color: '#ca8a04' },
  'special-attack': { labelPt: 'Atq. Esp.', shortLabel: 'SpA', color: '#2563eb' },
  'special-defense': { labelPt: 'Def. Esp.', shortLabel: 'SpD', color: '#7c3aed' },
  speed: { labelPt: 'Velocidade', shortLabel: 'SPE', color: '#db2777' },
};

export function formatDexId(id: number): string {
  return `#${String(id).padStart(id >= 1000 ? 4 : 3, '0')}`;
}

export function formatSlug(slug: string): string {
  if (!slug) return '';
  const specialNames: Record<string, string> = {
    'mr-mime': 'Mr. Mime',
    'mr-rime': 'Mr. Rime',
    'mime-jr': 'Mime Jr.',
    'type-null': 'Type: Null',
    'ho-oh': 'Ho-Oh',
    'porygon-z': 'Porygon-Z',
    'jangmo-o': 'Jangmo-o',
    'hakamo-o': 'Hakamo-o',
    'kommo-o': 'Kommo-o',
    'tapu-koko': 'Tapu Koko',
    'tapu-lele': 'Tapu Lele',
    'tapu-bulu': 'Tapu Bulu',
    'tapu-fini': 'Tapu Fini',
    'nidoran-f': 'Nidoran♀',
    'nidoran-m': 'Nidoran♂',
    'farfetchd': "Farfetch'd",
    'sirfetchd': "Sirfetch'd",
    'flabebe': 'Flabébé',
    'wo-chien': 'Wo-Chien',
    'chien-pao': 'Chien-Pao',
    'ting-lu': 'Ting-Lu',
    'chi-yu': 'Chi-Yu',
    'legends-za': 'Legends: Z-A',
    'legends-arceus': 'Legends: Arceus',
    'scarlet-violet': 'Scarlet & Violet',
    'sword-shield': 'Sword & Shield',
    'brilliant-diamond-and-shining-pearl': 'Brilliant Diamond & Shining Pearl',
    'brilliant-diamond-shining-pearl': 'Brilliant Diamond & Shining Pearl',
    'lets-go-pikachu-lets-go-eevee': "Let's Go Pikachu & Eevee",
    'ultra-sun-ultra-moon': 'Ultra Sun & Ultra Moon',
    'sun-moon': 'Sun & Moon',
    'omega-ruby-alpha-sapphire': 'Omega Ruby & Alpha Sapphire',
    'heartgold-soulsilver': 'HeartGold & SoulSilver',
    'firered-leafgreen': 'FireRed & LeafGreen',
    'black-2-white-2': 'Black 2 & White 2',
    'heartgold': 'HeartGold',
    'soulsilver': 'SoulSilver',
    'firered': 'FireRed',
    'leafgreen': 'LeafGreen',
    'lets-go-eevee': "Let's Go Eevee",
    'lets-go-pikachu': "Let's Go Pikachu",
    'black-2': 'Black 2',
    'white-2': 'White 2',
    'xd': 'XD: Gale of Darkness',
  };
  if (specialNames[slug]) return specialNames[slug];
  return slug
    .split('-')
    .map((part) => (part ? part.charAt(0).toUpperCase() + part.slice(1) : ''))
    .join(' ');
}

export function formatHeight(decimeters: number): string {
  const meters = decimeters / 10;
  const totalInches = meters * 39.3701;
  const feet = Math.floor(totalInches / 12);
  const inches = Math.round(totalInches % 12);
  const normalizedFeet = inches === 12 ? feet + 1 : feet;
  const normalizedInches = inches === 12 ? 0 : inches;
  return `${meters.toFixed(1)} m (${normalizedFeet}'${String(normalizedInches).padStart(2, '0')}")`;
}

export function formatWeight(hectograms: number): string {
  const kg = hectograms / 10;
  const lbs = kg * 2.20462;
  return `${kg.toFixed(1)} kg (${lbs.toFixed(1)} lbs)`;
}

export function extractIdFromUrl(url: string): number {
  const match = url.match(/\/(\d+)\/?$/);
  return match ? Number(match[1]) : 0;
}

export function getOfficialArtworkUrl(id: number, shiny = false): string {
  if (id <= 0) return '/pokebola.webp';
  return shiny
    ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/${id}.png`
    : `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

export function calculateStatRange(
  baseStat: number,
  key: PokemonStat['key'],
  level: 50 | 100,
  pokemonId?: number
): { min: number; max: number } {
  if (key === 'hp') {
    // Shedinja edge case: HP is always 1
    if (pokemonId === 292 || baseStat === 1) {
      return { min: 1, max: 1 };
    }
    const min = Math.floor(((2 * baseStat + 0 + 0) * level) / 100) + level + 10;
    const max = Math.floor(((2 * baseStat + 31 + 63) * level) / 100) + level + 10;
    return { min, max };
  }
  const rawMin = Math.floor(((2 * baseStat + 0 + 0) * level) / 100) + 5;
  const rawMax = Math.floor(((2 * baseStat + 31 + 63) * level) / 100) + 5;
  return {
    min: Math.floor(rawMin * 0.9),
    max: Math.floor(rawMax * 1.1),
  };
}

export function humanizeStatColor(value: number): string {
  if (value >= 120) return '#15803d';
  if (value >= 90) return '#4d7c0f';
  if (value >= 65) return '#ca8a04';
  if (value >= 45) return '#ea580c';
  return '#b91c1c';
}

const LEARN_METHOD_PT: Record<string, string> = {
  'level-up': 'Nível',
  machine: 'TM / HM',
  egg: 'Ovo',
  tutor: 'Tutor',
  'stadium-surfing-pikachu': 'Evento Stadium',
  'light-ball-egg': 'Ovo (Light Ball)',
  'colosseum-purification': 'Purificação',
  'xd-shadow': 'Sombra (XD)',
  'xd-purification': 'Purificação (XD)',
  'form-change': 'Mudança de forma',
  'zygarde-cube': 'Cubo Zygarde',
};

export function translateLearnMethod(method: string): string {
  return LEARN_METHOD_PT[method] || formatSlug(method);
}

const GROWTH_RATE_PT: Record<string, string> = {
  slow: 'Lento',
  medium: 'Médio',
  fast: 'Rápido',
  'medium-slow': 'Médio-lento',
  'slow-then-very-fast': 'Errático',
  'fast-then-very-slow': 'Flutuante',
};

export function translateGrowthRate(rate: string | null): string {
  if (!rate) return '—';
  return GROWTH_RATE_PT[rate] || formatSlug(rate);
}

const DAMAGE_CLASS_PT: Record<string, string> = {
  physical: 'Físico',
  special: 'Especial',
  status: 'Status',
};

export function translateDamageClass(damageClass: string): string {
  return DAMAGE_CLASS_PT[damageClass] || formatSlug(damageClass);
}

const HABITAT_PT: Record<string, string> = {
  cave: 'Caverna',
  forest: 'Floresta',
  grassland: 'Planície',
  mountain: 'Montanha',
  rare: 'Raro',
  'rough-terrain': 'Terreno acidentado',
  sea: 'Mar',
  urban: 'Urbano',
  'waters-edge': 'Beira d’água',
};

export function translateHabitat(habitat: string | null): string {
  if (!habitat) return 'Desconhecido';
  return HABITAT_PT[habitat] || formatSlug(habitat);
}

const GENERATION_PT: Record<string, string> = {
  'generation-i': 'Geração I (Kanto)',
  'generation-ii': 'Geração II (Johto)',
  'generation-iii': 'Geração III (Hoenn)',
  'generation-iv': 'Geração IV (Sinnoh)',
  'generation-v': 'Geração V (Unova)',
  'generation-vi': 'Geração VI (Kalos)',
  'generation-vii': 'Geração VII (Alola)',
  'generation-viii': 'Geração VIII (Galar)',
  'generation-ix': 'Geração IX (Paldea)',
};

export function translateGeneration(gen: string): string {
  return GENERATION_PT[gen] || formatSlug(gen);
}

const EGG_GROUP_PT: Record<string, string> = {
  monster: 'Monstro',
  water1: 'Água 1',
  water2: 'Água 2',
  water3: 'Água 3',
  bug: 'Inseto',
  flying: 'Voador',
  ground: 'Campo',
  fairy: 'Fada',
  plant: 'Planta',
  humanshape: 'Humanoide',
  mineral: 'Mineral',
  indeterminate: 'Amorfo',
  ditto: 'Ditto',
  dragon: 'Dragão',
  'no-eggs': 'Sem ovos',
};

export function translateEggGroup(group: string): string {
  return EGG_GROUP_PT[group] || formatSlug(group);
}

const ENCOUNTER_METHOD_PT: Record<string, string> = {
  walk: 'Caminhando',
  'old-rod': 'Vara Velha',
  'good-rod': 'Vara Boa',
  'super-rod': 'Super Vara',
  surf: 'Surfando',
  'rock-smash': 'Esmagar Pedra',
  headbutt: 'Cabeçada',
  'dark-grass': 'Grama Escura',
  'grass-spots': 'Grama Agitada',
  'cave-spots': 'Poeira em Caverna',
  'bridge-spots': 'Sombra na Ponte',
  'super-rod-spots': 'Peixe em Ondulação',
  'surf-spots': 'Surf em Ondulação',
  'yellow-flowers': 'Flores Amarelas',
  'purple-flowers': 'Flores Roxas',
  'red-flowers': 'Flores Vermelhas',
  'rough-terrain': 'Terreno Acidentado',
  gift: 'Presente',
  'gift-egg': 'Ovo (Presente)',
  'only-one': 'Encontro Único',
  pokeflute: 'Poké Flauta',
  'headbutt-low': 'Cabeçada (baixa)',
  'headbutt-normal': 'Cabeçada',
  'headbutt-high': 'Cabeçada (alta)',
  'squirt-bottle': 'Squirt Bottle',
  'wailmer-pail': 'Wailmer Pail',
  seaweed: 'Algas Marinhas',
  'roaming-grass': 'Errante (Grama)',
  'roaming-water': 'Errante (Água)',
};

export function translateEncounterMethod(method: string): string {
  return ENCOUNTER_METHOD_PT[method] || formatSlug(method);
}

const SHAPE_PT: Record<string, string> = {
  ball: 'Esférico',
  squiggle: 'Serpentino',
  fish: 'Pisciforme',
  arms: 'Com braços',
  blob: 'Amorfo',
  upright: 'Ereto (bípede)',
  legs: 'Com pernas',
  quadruped: 'Quadrúpede',
  wings: 'Alado',
  tentacles: 'Com tentáculos',
  heads: 'Múltiplas cabeças',
  humanoid: 'Humanoide',
  'bug-wings': 'Inseto alado',
  armor: 'Couraçado',
};

export function translateShape(shape: string | null): string {
  if (!shape) return '—';
  return SHAPE_PT[shape] || formatSlug(shape);
}

const COLOR_PT: Record<string, string> = {
  black: 'Preto',
  blue: 'Azul',
  brown: 'Marrom',
  gray: 'Cinza',
  green: 'Verde',
  pink: 'Rosa',
  purple: 'Roxo',
  red: 'Vermelho',
  white: 'Branco',
  yellow: 'Amarelo',
};

export function translateColor(color: string | null): string {
  if (!color) return '—';
  return COLOR_PT[color] || formatSlug(color);
}

const TIME_OF_DAY_PT: Record<string, string> = {
  day: 'de dia',
  night: 'à noite',
  dusk: 'ao entardecer',
};

export function humanizeEvolutionTriggers(
  details: Array<{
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
  }>
): string[] {
  if (!details || details.length === 0) return [];
  const labels: string[] = [];

  for (const d of details) {
    const parts: string[] = [];
    const triggerName = d.trigger?.name || '';

    if (triggerName === 'level-up') {
      if (d.min_level != null) parts.push(`Nv. ${d.min_level}`);
      else parts.push('Subir nível');
    } else if (triggerName === 'use-item' && d.item?.name) {
      parts.push(`Usar ${formatSlug(d.item.name)}`);
    } else if (triggerName === 'trade') {
      parts.push('Troca');
      if (d.trade_species?.name) parts.push(`com ${formatSlug(d.trade_species.name)}`);
    } else if (triggerName === 'shed') {
      parts.push('Espaço livre na equipe + Poké Ball');
    } else if (triggerName === 'spin') {
      parts.push('Girar personagem');
    } else if (triggerName === 'tower-of-darkness') {
      parts.push('Torre das Trevas');
    } else if (triggerName === 'tower-of-waters') {
      parts.push('Torre das Águas');
    } else if (triggerName === 'three-critical-hits') {
      parts.push('3 críticos em batalha');
    } else if (triggerName === 'take-damage') {
      parts.push('Sofrer dano e passar no arco');
    } else if (triggerName === 'recoil-damage') {
      parts.push('Sofrer dano de recuo');
    } else if (triggerName) {
      parts.push(formatSlug(triggerName));
    }

    if (d.held_item?.name) parts.push(`segurando ${formatSlug(d.held_item.name)}`);
    if (d.min_happiness != null) parts.push(`Amizade ≥ ${d.min_happiness}`);
    if (d.min_affection != null) parts.push(`Afeição ≥ ${d.min_affection}`);
    if (d.min_beauty != null) parts.push(`Beleza ≥ ${d.min_beauty}`);
    if (d.time_of_day) parts.push(TIME_OF_DAY_PT[d.time_of_day] || d.time_of_day);
    if (d.known_move?.name) parts.push(`golpe ${formatSlug(d.known_move.name)}`);
    if (d.known_move_type?.name) parts.push(`golpe tipo ${formatSlug(d.known_move_type.name)}`);
    if (d.location?.name) parts.push(`em ${formatSlug(d.location.name)}`);
    if (d.gender === 1) parts.push('Fêmea');
    if (d.gender === 2) parts.push('Macho');
    if (d.needs_overworld_rain) parts.push('com chuva');
    if (d.turn_upside_down) parts.push('virar console');
    if (d.relative_physical_stats === 1) parts.push('Atk > Def');
    if (d.relative_physical_stats === -1) parts.push('Atk < Def');
    if (d.relative_physical_stats === 0) parts.push('Atk = Def');
    if (d.party_species?.name) parts.push(`${formatSlug(d.party_species.name)} na equipe`);
    if (d.party_type?.name) parts.push(`tipo ${formatSlug(d.party_type.name)} na equipe`);

    const combined = parts.join(' · ');
    if (combined && !labels.includes(combined)) {
      labels.push(combined);
    }
  }

  return labels;
}

export function cleanFlavorText(raw: string): string {
  return raw.replace(/[\f\n\r\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
}

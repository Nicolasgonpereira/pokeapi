export type PokemonTypeName =
  | 'normal'
  | 'fire'
  | 'water'
  | 'electric'
  | 'grass'
  | 'ice'
  | 'fighting'
  | 'poison'
  | 'ground'
  | 'flying'
  | 'psychic'
  | 'bug'
  | 'rock'
  | 'ghost'
  | 'dragon'
  | 'dark'
  | 'steel'
  | 'fairy';

export interface PokemonIndexItem {
  id: number;
  name: string;
  url: string;
}

export interface PokemonStat {
  key: 'hp' | 'attack' | 'defense' | 'special-attack' | 'special-defense' | 'speed';
  baseStat: number;
  effort: number;
}

export interface PokemonSummary {
  id: number;
  name: string;
  displayName: string;
  types: PokemonTypeName[];
  artwork: string;
  artworkShiny: string | null;
  spriteDefault: string | null;
  bst: number;
  height: number;
  weight: number;
  abilities: string[];
  stats: PokemonStat[];
}

export interface AbilityDetail {
  name: string;
  displayName: string;
  isHidden: boolean;
  slot: number;
  effect: string;
  shortEffect: string;
}

export interface HeldItemInfo {
  name: string;
  displayName: string;
  rarity: number;
  versions: string[];
}

export interface FlavorEntry {
  text: string;
  version: string;
}

export interface LocalizedName {
  language: string;
  label: string;
  name: string;
}

export interface PokemonVariety {
  name: string;
  displayName: string;
  id: number;
  isDefault: boolean;
  artwork: string;
}

export interface PokemonSpeciesData {
  id: number;
  name: string;
  genus: string;
  generation: string;
  habitat: string | null;
  shape: string | null;
  color: string | null;
  captureRate: number;
  baseHappiness: number | null;
  growthRate: string | null;
  hatchCounter: number | null;
  genderRate: number; // -1 = genderless, 0..8 = eighths female
  eggGroups: string[];
  isLegendary: boolean;
  isMythical: boolean;
  isBaby: boolean;
  hasGenderDifferences: boolean;
  formsSwitchable: boolean;
  flavorEntries: FlavorEntry[];
  localizedNames: LocalizedName[];
  varieties: PokemonVariety[];
  evolutionChainUrl: string | null;
}

export interface EvolutionTriggerDetail {
  labels: string[];
}

export interface EvolutionNode {
  id: number;
  name: string;
  displayName: string;
  artwork: string;
  triggers: EvolutionTriggerDetail[];
  evolvesTo: EvolutionNode[];
}

export interface TypeMatchupGroup {
  multiplier: number;
  types: PokemonTypeName[];
}

export interface TypeMatchupSummary {
  defensive: {
    quadWeak: PokemonTypeName[];
    weak: PokemonTypeName[];
    neutral: PokemonTypeName[];
    resist: PokemonTypeName[];
    quadResist: PokemonTypeName[];
    immune: PokemonTypeName[];
    multipliers: Record<PokemonTypeName, number>;
  };
  offensive: {
    superEffective: PokemonTypeName[];
    notVeryEffective: PokemonTypeName[];
    noEffect: PokemonTypeName[];
  };
}

export interface MoveEntry {
  name: string;
  displayName: string;
  url: string;
  method: string;
  level: number;
  versionGroup: string;
  versionGroups: string[];
  methodsByGroup: {
    versionGroup: string;
    method: string;
    level: number;
  }[];
}

export interface MoveDetail {
  name: string;
  displayName: string;
  type: PokemonTypeName;
  damageClass: 'physical' | 'special' | 'status';
  power: number | null;
  accuracy: number | null;
  pp: number | null;
  priority: number;
  effect: string;
  effectChance: number | null;
}

export interface EncounterEntry {
  method: string;
  minLevel: number;
  maxLevel: number;
  chance: number;
}

export interface EncounterLocation {
  locationName: string;
  entries: EncounterEntry[];
}

export interface EncounterGroup {
  version: string;
  locations: EncounterLocation[];
}

export interface SpriteEntry {
  key: string;
  label: string;
  url: string;
  category: 'artwork' | 'animated' | 'pixel';
}

export interface PokemonFullDossier {
  id: number;
  name: string;
  displayName: string;
  types: PokemonTypeName[];
  height: number; // decimeters
  weight: number; // hectograms
  baseExperience: number | null;
  order: number;
  stats: PokemonStat[];
  bst: number;
  abilities: AbilityDetail[];
  heldItems: HeldItemInfo[];
  cries: {
    latest: string | null;
    legacy: string | null;
  };
  artwork: string;
  artworkShiny: string | null;
  homeDefault: string | null;
  showdownDefault: string | null;
  sprites: SpriteEntry[];
  moves: MoveEntry[];
  availableVersionGroups: string[];
  species: PokemonSpeciesData;
  evolutionChain: EvolutionNode | null;
  typeMatchups: TypeMatchupSummary;
  prevId: number | null;
  nextId: number | null;
  encountersUrl: string;
}

'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  STAT_META,
  TYPE_META,
  calculateStatRange,
  formatDexId,
  formatHeight,
  formatWeight,
  humanizeStatColor,
  translateColor,
  translateGeneration,
  translateHabitat,
  translateShape,
} from '../lib/pokemon-meta';
import type { PokemonFullDossier, PokemonSummary, PokemonTypeName } from '../lib/types';
import { useCompare } from './CompareContext';
import DossierBreedingEncountersTab from './DossierBreedingEncountersTab';
import DossierEvolutionTab from './DossierEvolutionTab';
import DossierMovesTab from './DossierMovesTab';
import StatRadarChart from './StatRadarChart';
import TypeBadge from './TypeBadge';

type DossierTab = 'overview' | 'stats' | 'evolution' | 'moves' | 'breeding' | 'sprites';
type ArtworkMode = 'official' | 'shiny' | 'home' | 'showdown';

const TABS: Array<{ id: DossierTab; label: string }> = [
  { id: 'overview', label: 'Geral' },
  { id: 'stats', label: 'Atributos' },
  { id: 'evolution', label: 'Evolução' },
  { id: 'moves', label: 'Golpes' },
  { id: 'breeding', label: 'Encontros' },
  { id: 'sprites', label: 'Sprites' },
];

const TAB_IDS = new Set<DossierTab>([
  'overview',
  'stats',
  'evolution',
  'moves',
  'breeding',
  'sprites',
]);

export default function PokemonDossierClient({
  dossier,
  backHref = '/',
}: {
  dossier: PokemonFullDossier;
  backHref?: string;
}) {
  const { isSelected, toggleItem } = useCompare();
  const [activeTab, setActiveTab] = useState<DossierTab>('overview');
  const [artworkMode, setArtworkMode] = useState<ArtworkMode>('official');
  const [calcLevel, setCalcLevel] = useState<50 | 100>(100);
  const [playingCry, setPlayingCry] = useState<'latest' | 'legacy' | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Sync active tab from URL hash on mount (supports deep links without server re-fetch)
  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash.replace('#', '') as DossierTab;
      if (TAB_IDS.has(hash)) {
        setActiveTab(hash);
      }
    };
    const timer = window.setTimeout(applyHash, 0);
    window.addEventListener('hashchange', applyHash);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('hashchange', applyHash);
    };
  }, []);

  // Cleanup cry audio when navigating away
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  function selectTab(tab: DossierTab) {
    setActiveTab(tab);
    try {
      const url = tab === 'overview' ? window.location.pathname : `${window.location.pathname}#${tab}`;
      window.history.replaceState(null, '', url);
    } catch {
      // Ignore history restrictions
    }
  }

  const primaryType = dossier.types[0] || 'normal';
  const accentColor = TYPE_META[primaryType].color;
  const selected = isSelected(dossier.id);

  const summaryForCompare: PokemonSummary = {
    id: dossier.id,
    name: dossier.name,
    displayName: dossier.displayName,
    types: dossier.types,
    artwork: dossier.artwork,
    artworkShiny: dossier.artworkShiny,
    spriteDefault: dossier.sprites.find((s) => s.key === 'pixel-front')?.url || null,
    bst: dossier.bst,
    height: dossier.height,
    weight: dossier.weight,
    abilities: dossier.abilities.map((a) => a.displayName),
    stats: dossier.stats,
  };

  const activeArtwork = (() => {
    if (artworkMode === 'shiny' && dossier.artworkShiny) return dossier.artworkShiny;
    if (artworkMode === 'home' && dossier.homeDefault) return dossier.homeDefault;
    if (artworkMode === 'showdown' && dossier.showdownDefault) {
      return dossier.showdownDefault;
    }
    return dossier.artwork;
  })();

  function playCry(kind: 'latest' | 'legacy') {
    const src = dossier.cries[kind];
    if (!src) return;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    const audio = new Audio(src);
    audio.volume = 0.45;
    audioRef.current = audio;
    setPlayingCry(kind);
    audio.onended = () => setPlayingCry(null);
    audio.onerror = () => setPlayingCry(null);
    audio.play().catch(() => setPlayingCry(null));
  }

  const heroFlavor = dossier.species.flavorEntries[0] || null;
  const evYields = dossier.stats.filter((s) => s.effort > 0);
  const defensive = dossier.typeMatchups.defensive;
  const offensive = dossier.typeMatchups.offensive;

  const matchupRows: Array<{
    label: string;
    multiplier: string;
    pillClass: string;
    types: PokemonTypeName[];
  }> = [
    { label: 'Super fraco contra', multiplier: '4×', pillClass: 'multiplier-4', types: defensive.quadWeak },
    { label: 'Fraco contra', multiplier: '2×', pillClass: 'multiplier-2', types: defensive.weak },
    { label: 'Resistente a', multiplier: '0.5×', pillClass: 'multiplier-half', types: defensive.resist },
    { label: 'Muito resistente a', multiplier: '0.25×', pillClass: 'multiplier-half', types: defensive.quadResist },
    { label: 'Imune a', multiplier: '0×', pillClass: 'multiplier-zero', types: defensive.immune },
  ].filter((row) => row.types.length > 0);

  return (
    <article style={{ '--card-accent': accentColor } as CSSProperties}>
      <div className="dossier-topbar">
        <Link href={backHref} className="secondary-btn" style={{ height: 38, padding: '0 1rem' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          <span>Voltar ao catálogo</span>
        </Link>

        <div className="dossier-nav-pair">
          {dossier.prevId && (
            <Link
              href={`/pokemon/${dossier.prevId}`}
              className="secondary-btn"
              style={{ height: 38, padding: '0 0.9rem' }}
            >
              <span className="mono">{formatDexId(dossier.prevId)}</span>
              <span>Anterior</span>
            </Link>
          )}
          {dossier.nextId && (
            <Link
              href={`/pokemon/${dossier.nextId}`}
              className="secondary-btn"
              style={{ height: 38, padding: '0 0.9rem' }}
            >
              <span>Próximo</span>
              <span className="mono">{formatDexId(dossier.nextId)}</span>
            </Link>
          )}
        </div>
      </div>

      <header className="dossier-hero">
        <div className="dossier-stage">
          <img
            src="/pokebola.webp"
            alt=""
            aria-hidden="true"
            className="dossier-watermark"
          />
          <img
            src={activeArtwork}
            alt={dossier.displayName}
            className="dossier-artwork"
            onError={(e) => {
              const target = e.currentTarget;
              if (target.dataset.fallback) return;
              target.dataset.fallback = '1';
              target.src = '/pokebola.webp';
            }}
          />
          <div className="sprite-mode-strip" role="group" aria-label="Alternar visual">
            <button
              type="button"
              className="sprite-mode-btn"
              aria-pressed={artworkMode === 'official'}
              onClick={() => setArtworkMode('official')}
            >
              Oficial
            </button>
            {dossier.artworkShiny && (
              <button
                type="button"
                className="sprite-mode-btn"
                aria-pressed={artworkMode === 'shiny'}
                onClick={() => setArtworkMode('shiny')}
              >
                Shiny
              </button>
            )}
            {dossier.homeDefault && (
              <button
                type="button"
                className="sprite-mode-btn"
                aria-pressed={artworkMode === 'home'}
                onClick={() => setArtworkMode('home')}
              >
                HOME 3D
              </button>
            )}
            {dossier.showdownDefault && (
              <button
                type="button"
                className="sprite-mode-btn"
                aria-pressed={artworkMode === 'showdown'}
                onClick={() => setArtworkMode('showdown')}
              >
                Animado
              </button>
            )}
          </div>
        </div>

        <div className="dossier-info">
          <div className="dossier-meta-line">
            <span className="dex-pill">{formatDexId(dossier.species.id)}</span>
            {dossier.species.generation && (
              <span className="special-badge">
                {translateGeneration(dossier.species.generation)}
              </span>
            )}
            {dossier.species.varieties.length > 1 && (
              <button
                type="button"
                className="special-badge special-badge-interactive"
                onClick={() => selectTab('evolution')}
              >
                <span>{dossier.species.varieties.length} formas</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            )}
            {dossier.species.isLegendary && (
              <span className="special-badge special-badge-legend">Lendário</span>
            )}
            {dossier.species.isMythical && (
              <span className="special-badge special-badge-myth">Mítico</span>
            )}
            {dossier.species.isBaby && (
              <span className="special-badge">Bebê</span>
            )}
          </div>

          <div>
            <h1 className="dossier-name">{dossier.displayName}</h1>
            <p className="dossier-genus">{dossier.species.genus}</p>
          </div>

          <div className="specimen-types">
            {dossier.types.map((t) => (
              <Link
                key={t}
                href={`/?type=${t}`}
                className="type-badge-link"
                title={`Filtrar catálogo pelo tipo ${TYPE_META[t].labelPt}`}
              >
                <TypeBadge type={t} size="lg" />
              </Link>
            ))}
          </div>

          {heroFlavor && (
            <p className="dossier-flavor-preview">
              &ldquo;{heroFlavor.text}&rdquo;{' '}
              <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                — {heroFlavor.version}
              </span>
            </p>
          )}

          <div className="dossier-quick-stats">
            <div className="quick-stat">
              <span className="quick-stat-label">Altura</span>
              <span className="quick-stat-value">
                {(dossier.height / 10).toFixed(1)} m
              </span>
            </div>
            <div className="quick-stat">
              <span className="quick-stat-label">Peso</span>
              <span className="quick-stat-value">
                {(dossier.weight / 10).toFixed(1)} kg
              </span>
            </div>
            <div className="quick-stat">
              <span className="quick-stat-label">Total (BST)</span>
              <span className="quick-stat-value">{dossier.bst}</span>
            </div>
            <div className="quick-stat">
              <span className="quick-stat-label">Exp. Base</span>
              <span className="quick-stat-value">
                {dossier.baseExperience ?? '—'}
              </span>
            </div>
          </div>

          <div className="dossier-actions">
            {dossier.cries.latest && (
              <button
                type="button"
                className="primary-btn"
                style={{ height: 40, padding: '0 1.2rem', fontSize: '0.88rem' }}
                onClick={() => playCry('latest')}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </svg>
                <span>{playingCry === 'latest' ? 'Tocando grito...' : 'Ouvir Grito'}</span>
              </button>
            )}
            {dossier.cries.legacy && (
              <button
                type="button"
                className="secondary-btn"
                onClick={() => playCry('legacy')}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                </svg>
                <span>{playingCry === 'legacy' ? 'Tocando...' : 'Grito Clássico'}</span>
              </button>
            )}
            <button
              type="button"
              className="secondary-btn"
              aria-pressed={selected}
              onClick={() => toggleItem(summaryForCompare)}
            >
              {selected ? (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
                </svg>
              )}
              <span>{selected ? 'Na comparação' : 'Comparar Pokémon'}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="tabs-bar-wrap">
        <div className="tabs-bar" role="tablist" aria-label="Seções do dossiê">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={activeTab === tab.id}
              aria-controls={`panel-${tab.id}`}
              className="tab-btn"
              onClick={() => selectTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div role="tabpanel" id={`panel-${activeTab}`} aria-labelledby={`tab-${activeTab}`}>
        {activeTab === 'overview' && (
          <div className="tab-panel">
            {dossier.species.flavorEntries.length > 0 && (
              <section className="data-section">
                <div className="data-section-header">
                  <h2 className="data-section-title">Registros da Pokédex</h2>
                  <span style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                    {dossier.species.flavorEntries.length}{' '}
                    {dossier.species.flavorEntries.length === 1 ? 'registro' : 'registros'}
                  </span>
                </div>
                <div className="flavor-timeline">
                  {dossier.species.flavorEntries.map((entry, idx) => (
                    <div key={`${entry.version}-${idx}`} className="flavor-entry-item">
                      <span className="flavor-entry-version">{entry.version}</span>
                      <p className="flavor-entry-text">{entry.text}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <div className="two-col-grid">
              <section className="data-section">
                <h2 className="data-section-title">Ficha Taxonômica</h2>
                <div className="kv-grid">
                  <div className="kv-item">
                    <span className="kv-label">Altura</span>
                    <span className="kv-value mono">{formatHeight(dossier.height)}</span>
                  </div>
                  <div className="kv-item">
                    <span className="kv-label">Peso</span>
                    <span className="kv-value mono">{formatWeight(dossier.weight)}</span>
                  </div>
                  <div className="kv-item">
                    <span className="kv-label">Geração</span>
                    <span className="kv-value">
                      {translateGeneration(dossier.species.generation)}
                    </span>
                  </div>
                  <div className="kv-item">
                    <span className="kv-label">Habitat</span>
                    <span className="kv-value">
                      {translateHabitat(dossier.species.habitat)}
                    </span>
                  </div>
                  <div className="kv-item">
                    <span className="kv-label">Formato</span>
                    <span className="kv-value">
                      {translateShape(dossier.species.shape)}
                    </span>
                  </div>
                  <div className="kv-item">
                    <span className="kv-label">Cor Oficial</span>
                    <span className="kv-value">
                      {translateColor(dossier.species.color)}
                    </span>
                  </div>
                </div>
              </section>

              <section className="data-section">
                <h2 className="data-section-title">Habilidades</h2>
                <div className="ability-list">
                  {dossier.abilities.map((ability) => (
                    <div key={`${ability.name}-${ability.slot}`} className="ability-row">
                      <div className="ability-row-head">
                        <span className="ability-name">{ability.displayName}</span>
                        <span
                          className={`ability-tag ${ability.isHidden ? 'ability-tag-hidden' : ''}`}
                        >
                          {ability.isHidden ? 'Habilidade Oculta' : `Slot ${ability.slot}`}
                        </span>
                      </div>
                      <p className="ability-desc">{ability.shortEffect}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {dossier.species.localizedNames.length > 0 && (
              <section className="data-section">
                <h2 className="data-section-title">Nomes em Outros Idiomas</h2>
                <div className="kv-grid">
                  {dossier.species.localizedNames.map((ln) => (
                    <div key={ln.language} className="kv-item">
                      <span className="kv-label">{ln.label}</span>
                      <span className="kv-value">{ln.name}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {dossier.heldItems.length > 0 && (
              <section className="data-section">
                <h2 className="data-section-title">Itens Carregados (Wild Held Items)</h2>
                <div className="three-col-grid">
                  {dossier.heldItems.map((item) => (
                    <div key={item.name} className="kv-item">
                      <span className="kv-value">{item.displayName}</span>
                      <span className="kv-label mono">
                        Raridade máx.: {item.rarity}%
                      </span>
                      <span className="kv-label">
                        {item.versions.join(', ')}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="tab-panel">
            <section className="data-section">
              <div className="data-section-header">
                <div>
                  <h2 className="data-section-title">Atributos Base &amp; Calculadora</h2>
                  <p style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>
                    Faixa Mín–Máx considerando 0 IV / 0 EV (natureza negativa) até 31 IV / 252 EV (natureza positiva).
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.35rem' }} role="group" aria-label="Nível da calculadora">
                  <button
                    type="button"
                    className="filter-chip"
                    aria-pressed={calcLevel === 50}
                    onClick={() => setCalcLevel(50)}
                  >
                    Nível 50
                  </button>
                  <button
                    type="button"
                    className="filter-chip"
                    aria-pressed={calcLevel === 100}
                    onClick={() => setCalcLevel(100)}
                  >
                    Nível 100
                  </button>
                </div>
              </div>

              <div className="stats-layout">
                <div className="stat-rows">
                  {dossier.stats.map((stat) => {
                    const meta = STAT_META[stat.key];
                    const pct = Math.min(100, (stat.baseStat / 255) * 100);
                    const range = calculateStatRange(
                      stat.baseStat,
                      stat.key,
                      calcLevel,
                      dossier.id
                    );
                    return (
                      <div key={stat.key} className="stat-row">
                        <span className="stat-name">{meta.labelPt}</span>
                        <span className="stat-val">{stat.baseStat}</span>
                        <div className="stat-bar-track">
                          <div
                            className="stat-bar-fill"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: humanizeStatColor(stat.baseStat),
                            }}
                          />
                        </div>
                        <span className="stat-range" title={`Mín–Máx no Nível ${calcLevel}`}>
                          {range.min}–{range.max}
                        </span>
                      </div>
                    );
                  })}

                  <div className="stat-total-row">
                    <span style={{ fontWeight: 700 }}>Total (BST)</span>
                    <strong className="mono" style={{ fontSize: '1.1rem' }}>
                      {dossier.bst}
                    </strong>
                  </div>

                  {evYields.length > 0 && (
                    <p style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>
                      <strong>EVs concedidos ao derrotar:</strong>{' '}
                      {evYields
                        .map((ev) => `+${ev.effort} ${STAT_META[ev.key].labelPt}`)
                        .join(', ')}
                    </p>
                  )}
                </div>

                <StatRadarChart
                  stats={dossier.stats}
                  accentColor={accentColor}
                  pokemonName={dossier.displayName}
                />
              </div>
            </section>

            <div className="two-col-grid">
              <section className="data-section">
                <h2 className="data-section-title">Efetividade Defensiva</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {matchupRows.map((row) => (
                    <div key={row.label} className="matchup-group">
                      <div className="matchup-label">
                        <span className={`multiplier-pill ${row.pillClass}`}>
                          {row.multiplier}
                        </span>
                        <span>{row.label}</span>
                      </div>
                      <div className="specimen-types">
                        {row.types.map((t) => (
                          <TypeBadge key={t} type={t} size="sm" />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="data-section">
                <h2 className="data-section-title">Cobertura Ofensiva (STAB)</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {offensive.superEffective.length > 0 && (
                    <div className="matchup-group">
                      <div className="matchup-label">
                        <span className="multiplier-pill multiplier-half">2×</span>
                        <span>Vantagem ofensiva sobre</span>
                      </div>
                      <div className="specimen-types">
                        {offensive.superEffective.map((t) => (
                          <TypeBadge key={t} type={t} size="sm" />
                        ))}
                      </div>
                    </div>
                  )}
                  {offensive.notVeryEffective.length > 0 && (
                    <div className="matchup-group">
                      <div className="matchup-label">
                        <span className="multiplier-pill multiplier-2">0.5×</span>
                        <span>Pouco efetivo contra</span>
                      </div>
                      <div className="specimen-types">
                        {offensive.notVeryEffective.map((t) => (
                          <TypeBadge key={t} type={t} size="sm" />
                        ))}
                      </div>
                    </div>
                  )}
                  {offensive.noEffect.length > 0 && (
                    <div className="matchup-group">
                      <div className="matchup-label">
                        <span className="multiplier-pill multiplier-zero">0×</span>
                        <span>Sem efeito contra</span>
                      </div>
                      <div className="specimen-types">
                        {offensive.noEffect.map((t) => (
                          <TypeBadge key={t} type={t} size="sm" />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            </div>
          </div>
        )}

        {activeTab === 'evolution' && (
          <DossierEvolutionTab
            evolutionChain={dossier.evolutionChain}
            varieties={dossier.species.varieties}
            currentName={dossier.name}
            currentSpeciesName={dossier.species.name}
          />
        )}

        {activeTab === 'moves' && (
          <DossierMovesTab
            moves={dossier.moves}
            availableVersionGroups={dossier.availableVersionGroups}
          />
        )}

        {activeTab === 'breeding' && (
          <DossierBreedingEncountersTab
            pokemonId={dossier.id}
            species={dossier.species}
          />
        )}

        {activeTab === 'sprites' && (
          <div className="tab-panel">
            <section className="data-section">
              <div className="data-section-header">
                <h2 className="data-section-title">Galeria Completa de Sprites</h2>
                <span style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                  {dossier.sprites.length} variações disponíveis
                </span>
              </div>
              <div className="sprites-grid">
                {dossier.sprites.map((sprite) => (
                  <div key={sprite.key} className="sprite-tile">
                    <div className="sprite-tile-img-wrap">
                      <img
                        src={sprite.url}
                        alt={`${dossier.displayName} — ${sprite.label}`}
                        style={
                          sprite.category === 'pixel'
                            ? { imageRendering: 'pixelated', width: 96, height: 96 }
                            : undefined
                        }
                        onError={(e) => {
                          const tile = e.currentTarget.closest('.sprite-tile') as HTMLElement | null;
                          if (tile) tile.style.display = 'none';
                        }}
                      />
                    </div>
                    <span className="sprite-tile-label">{sprite.label}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </article>
  );
}

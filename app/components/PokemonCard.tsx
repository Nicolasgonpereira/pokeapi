'use client';

import Link from 'next/link';
import type { CSSProperties } from 'react';
import { TYPE_META, formatDexId } from '../lib/pokemon-meta';
import type { PokemonSummary } from '../lib/types';
import { useCompare } from './CompareContext';
import TypeBadge from './TypeBadge';

interface PokemonCardProps {
  pokemon: PokemonSummary;
  shiny?: boolean;
  index?: number;
  returnQuery?: string;
}

export default function PokemonCard({
  pokemon,
  shiny = false,
  index = 0,
  returnQuery = '',
}: PokemonCardProps) {
  const { isSelected, toggleItem } = useCompare();
  const primaryType = pokemon.types[0] || 'normal';
  const accentColor = TYPE_META[primaryType].color;
  const selected = isSelected(pokemon.id);
  const displayArtwork =
    shiny && pokemon.artworkShiny ? pokemon.artworkShiny : pokemon.artwork;

  const href = returnQuery
    ? `/pokemon/${pokemon.name}?from=${encodeURIComponent(returnQuery)}`
    : `/pokemon/${pokemon.name}`;

  const cardStyle = {
    '--card-accent': accentColor,
    animationDelay: `${Math.min(index, 11) * 28}ms`,
  } as CSSProperties;

  return (
    <article className="specimen-card" style={cardStyle}>
      <Link
        href={href}
        className="specimen-card-link"
        aria-label={`Abrir dossiê de ${pokemon.displayName} (${formatDexId(pokemon.id)})`}
      >
        <div className="specimen-plate">
          <span className="specimen-id">{formatDexId(pokemon.id)}</span>
          {shiny && pokemon.artworkShiny && (
            <span className="specimen-shiny-mark">SHINY</span>
          )}
          <img
            src="/pokebola.webp"
            alt=""
            aria-hidden="true"
            className="specimen-watermark"
            loading="lazy"
          />
          <img
            src={displayArtwork}
            alt={pokemon.displayName}
            className="specimen-artwork"
            loading={index < 8 ? 'eager' : 'lazy'}
            decoding="async"
            onError={(e) => {
              const target = e.currentTarget;
              if (target.dataset.fallbackApplied) return;
              target.dataset.fallbackApplied = '1';
              target.src = pokemon.spriteDefault || '/pokebola.webp';
            }}
          />
        </div>

        <div className="specimen-body">
          <h2 className="specimen-name">{pokemon.displayName}</h2>
          <div className="specimen-types">
            {pokemon.types.map((type) => (
              <TypeBadge key={type} type={type} size="sm" />
            ))}
          </div>
        </div>
      </Link>

      <div className="specimen-footer">
        <span className="specimen-bst" title="Soma dos Atributos Base (Base Stat Total)">
          BST <strong>{pokemon.bst}</strong>
        </span>
        <button
          type="button"
          className="compare-toggle-btn"
          aria-pressed={selected}
          onClick={() => toggleItem(pokemon)}
        >
          {selected ? (
            <>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>Selecionado</span>
            </>
          ) : (
            <>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
              <span>Comparar</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}

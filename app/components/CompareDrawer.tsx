'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import {
  STAT_META,
  formatDexId,
  formatHeight,
  formatWeight,
} from '../lib/pokemon-meta';
import type { PokemonStat } from '../lib/types';
import { useCompare } from './CompareContext';
import TypeBadge from './TypeBadge';

const STAT_ORDER: PokemonStat['key'][] = [
  'hp',
  'attack',
  'defense',
  'special-attack',
  'special-defense',
  'speed',
];

export default function CompareDrawer() {
  const { items, drawerOpen, setDrawerOpen, removeItem, clearItems } = useCompare();

  useEffect(() => {
    if (!drawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [drawerOpen, setDrawerOpen]);

  if (!drawerOpen) return null;

  const first = items[0] || null;
  const second = items[1] || null;

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setDrawerOpen(false);
      }}
    >
      <aside className="compare-drawer">
        <div className="compare-drawer-header">
          <div>
            <h2 id="compare-drawer-title" style={{ fontSize: '1.25rem' }}>
              Comparador Lado a Lado
            </h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
              {items.length}/2 Pokémon selecionados
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.45rem' }}>
            {items.length > 0 && (
              <button
                type="button"
                className="secondary-btn"
                style={{ height: 34, padding: '0 0.8rem', fontSize: '0.82rem' }}
                onClick={clearItems}
              >
                Limpar
              </button>
            )}
            <button
              type="button"
              className="nav-btn nav-btn-icon"
              onClick={() => setDrawerOpen(false)}
              aria-label="Fechar comparador"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="compare-drawer-body">
          {items.length === 0 ? (
            <div className="state-panel" style={{ padding: '2.5rem 1rem' }}>
              <h3>Nenhum Pokémon selecionado</h3>
              <p>
                Clique em &ldquo;Comparar&rdquo; em até dois cartões do catálogo ou na
                página de um Pokémon para comparar atributos, tipos e dimensões.
              </p>
              <button
                type="button"
                className="primary-btn"
                onClick={() => setDrawerOpen(false)}
              >
                Voltar ao catálogo
              </button>
            </div>
          ) : (
            <>
              <div className="compare-pair-grid">
                {[first, second].map((pokemon, idx) => (
                  <div key={pokemon ? pokemon.id : `empty-${idx}`} className="compare-slot">
                    {pokemon ? (
                      <>
                        <button
                          type="button"
                          onClick={() => removeItem(pokemon.id)}
                          aria-label={`Remover ${pokemon.displayName} da comparação`}
                          style={{
                            position: 'absolute',
                            top: 8,
                            right: 8,
                            width: 26,
                            height: 26,
                            borderRadius: '999px',
                            border: '1px solid var(--border)',
                            backgroundColor: 'var(--surface)',
                            color: 'var(--ink-muted)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                            <path d="M18 6 6 18M6 6l12 12" />
                          </svg>
                        </button>
                        <span className="dex-pill">{formatDexId(pokemon.id)}</span>
                        <img src={pokemon.artwork} alt={pokemon.displayName} />
                        <Link
                          href={`/pokemon/${pokemon.name}`}
                          onClick={() => setDrawerOpen(false)}
                          style={{
                            fontFamily: 'var(--font-display)',
                            fontWeight: 700,
                            fontSize: '1.1rem',
                            textDecoration: 'underline',
                            textDecorationColor: 'var(--border-strong)',
                          }}
                        >
                          {pokemon.displayName}
                        </Link>
                        <div className="specimen-types" style={{ justifyContent: 'center' }}>
                          {pokemon.types.map((t) => (
                            <TypeBadge key={t} type={t} size="sm" />
                          ))}
                        </div>
                      </>
                    ) : (
                      <div
                        style={{
                          minHeight: 196,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.4rem',
                          color: 'var(--ink-muted)',
                          fontSize: '0.88rem',
                        }}
                      >
                        <strong style={{ color: 'var(--ink)' }}>2º Espaço livre</strong>
                        <span>Selecione outro Pokémon para comparar.</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {first && second && (
                <>
                  <section className="data-section" style={{ padding: '1rem 1.15rem' }}>
                    <h3 style={{ fontSize: '1rem' }}>Atributos Base (BST)</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                      {STAT_ORDER.map((statKey) => {
                        const valA =
                          first.stats.find((s) => s.key === statKey)?.baseStat ?? 0;
                        const valB =
                          second.stats.find((s) => s.key === statKey)?.baseStat ?? 0;
                        const maxVal = Math.max(valA, valB, 140);
                        const pctA = Math.min(100, (valA / maxVal) * 100);
                        const pctB = Math.min(100, (valB / maxVal) * 100);

                        return (
                          <div key={statKey} className="compare-stat-row">
                            <span
                              className={`mono ${valA > valB ? 'compare-win' : ''}`}
                              style={{ textAlign: 'right' }}
                            >
                              {valA}
                            </span>
                            <div className="compare-bar-left">
                              <div
                                className="compare-bar-fill-a"
                                style={{ width: `${pctA}%` }}
                              />
                            </div>
                            <span
                              style={{
                                textAlign: 'center',
                                fontSize: '0.76rem',
                                fontWeight: 700,
                                color: 'var(--ink-secondary)',
                              }}
                            >
                              {STAT_META[statKey].shortLabel}
                            </span>
                            <div className="compare-bar-right">
                              <div
                                className="compare-bar-fill-b"
                                style={{ width: `${pctB}%` }}
                              />
                            </div>
                            <span
                              className={`mono ${valB > valA ? 'compare-win' : ''}`}
                              style={{ textAlign: 'left' }}
                            >
                              {valB}
                            </span>
                          </div>
                        );
                      })}

                      <div
                        className="compare-stat-row"
                        style={{
                          paddingTop: '0.6rem',
                          borderTop: '1px solid var(--border)',
                          fontWeight: 700,
                        }}
                      >
                        <span
                          className={`mono ${first.bst > second.bst ? 'compare-win' : ''}`}
                          style={{ textAlign: 'right' }}
                        >
                          {first.bst}
                        </span>
                        <span style={{ fontSize: '0.74rem', color: 'var(--ink-muted)', textAlign: 'right' }}>
                          {first.bst - second.bst > 0 ? `+${first.bst - second.bst}` : first.bst - second.bst}
                        </span>
                        <span style={{ textAlign: 'center', fontSize: '0.78rem' }}>TOTAL</span>
                        <span style={{ fontSize: '0.74rem', color: 'var(--ink-muted)', textAlign: 'left' }}>
                          {second.bst - first.bst > 0 ? `+${second.bst - first.bst}` : second.bst - first.bst}
                        </span>
                        <span
                          className={`mono ${second.bst > first.bst ? 'compare-win' : ''}`}
                          style={{ textAlign: 'left' }}
                        >
                          {second.bst}
                        </span>
                      </div>
                    </div>
                  </section>

                  <section className="data-section" style={{ padding: '1rem 1.15rem' }}>
                    <h3 style={{ fontSize: '1rem' }}>Dimensões e Habilidades</h3>
                    <div className="compare-pair-grid" style={{ fontSize: '0.88rem' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                        <p>
                          <strong>Altura:</strong>{' '}
                          <span className="mono">{formatHeight(first.height)}</span>
                        </p>
                        <p>
                          <strong>Peso:</strong>{' '}
                          <span className="mono">{formatWeight(first.weight)}</span>
                        </p>
                        <p>
                          <strong>Habilidades:</strong> {first.abilities.join(', ')}
                        </p>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                        <p>
                          <strong>Altura:</strong>{' '}
                          <span className="mono">{formatHeight(second.height)}</span>
                        </p>
                        <p>
                          <strong>Peso:</strong>{' '}
                          <span className="mono">{formatWeight(second.weight)}</span>
                        </p>
                        <p>
                          <strong>Habilidades:</strong> {second.abilities.join(', ')}
                        </p>
                      </div>
                    </div>
                  </section>
                </>
              )}
            </>
          )}
        </div>
      </aside>
    </div>
  );
}

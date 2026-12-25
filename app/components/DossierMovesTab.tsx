'use client';

import { Fragment, useMemo, useState } from 'react';
import { getMoveDetail } from '../lib/pokeapi.client';
import {
  formatSlug,
  translateDamageClass,
  translateLearnMethod,
} from '../lib/pokemon-meta';
import type { MoveDetail, MoveEntry } from '../lib/types';
import TypeBadge from './TypeBadge';

interface DossierMovesTabProps {
  moves: MoveEntry[];
  availableVersionGroups: string[];
}

const METHOD_FILTERS = ['all', 'level-up', 'machine', 'egg', 'tutor'];

export default function DossierMovesTab({
  moves,
  availableVersionGroups,
}: DossierMovesTabProps) {
  const [selectedGroup, setSelectedGroup] = useState<string>(
    availableVersionGroups[0] || 'all'
  );
  const [selectedMethod, setSelectedMethod] = useState<string>('all');
  const [moveSearch, setMoveSearch] = useState('');
  const [expandedMove, setExpandedMove] = useState<string | null>(null);
  const [moveDetails, setMoveDetails] = useState<Record<string, MoveDetail>>({});
  const [loadingMove, setLoadingMove] = useState<string | null>(null);
  const [moveError, setMoveError] = useState<string | null>(null);
  const [visibleLimit, setVisibleLimit] = useState(50);

  const filteredMoves = useMemo(() => {
    const q = moveSearch.trim().toLowerCase();

    const mapped = moves
      .map((m) => {
        if (selectedGroup === 'all') {
          return { ...m, effectiveMethod: m.method, effectiveLevel: m.level };
        }
        const groupEntries = m.methodsByGroup.filter(
          (d) => d.versionGroup === selectedGroup
        );
        if (groupEntries.length === 0) return null;
        const preferred =
          groupEntries.find((d) => d.method === 'level-up') || groupEntries[0];
        return {
          ...m,
          effectiveMethod: preferred.method,
          effectiveLevel: preferred.level,
        };
      })
      .filter((m): m is NonNullable<typeof m> => m !== null)
      .filter((m) => {
        if (selectedMethod !== 'all' && m.effectiveMethod !== selectedMethod) {
          return false;
        }
        if (q && !m.displayName.toLowerCase().includes(q) && !m.name.includes(q)) {
          return false;
        }
        return true;
      });

    mapped.sort((a, b) => {
      if (a.effectiveMethod === 'level-up' && b.effectiveMethod === 'level-up') {
        return a.effectiveLevel - b.effectiveLevel || a.displayName.localeCompare(b.displayName);
      }
      if (a.effectiveMethod === 'level-up') return -1;
      if (b.effectiveMethod === 'level-up') return 1;
      return a.displayName.localeCompare(b.displayName);
    });

    return mapped;
  }, [moves, selectedGroup, selectedMethod, moveSearch]);

  async function toggleMoveExpand(move: MoveEntry) {
    if (expandedMove === move.name) {
      setExpandedMove(null);
      return;
    }

    setExpandedMove(move.name);
    setMoveError(null);

    if (moveDetails[move.name]) return;

    setLoadingMove(move.name);
    try {
      const detail = await getMoveDetail(move.url);
      setMoveDetails((prev) => ({ ...prev, [move.name]: detail }));
    } catch {
      setMoveError('Não foi possível carregar os detalhes deste golpe.');
    } finally {
      setLoadingMove(null);
    }
  }

  const displayedMoves = filteredMoves.slice(0, visibleLimit);

  return (
    <div className="tab-panel">
      <section className="data-section">
        <div className="data-section-header">
          <div>
            <h2 className="data-section-title">Lista de Golpes</h2>
            <p style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
              {filteredMoves.length} golpes encontrados · clique em uma linha para
              carregar tipo, poder, precisão, PP e efeito.
            </p>
          </div>
        </div>

        <div className="moves-controls">
          <div className="search-box" style={{ flex: '1 1 220px', minWidth: 200 }}>
            <span className="search-icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </span>
            <input
              type="search"
              className="search-input"
              style={{ height: 40 }}
              placeholder="Filtrar golpe por nome..."
              value={moveSearch}
              onChange={(e) => {
                setMoveSearch(e.target.value);
                setVisibleLimit(50);
              }}
              aria-label="Filtrar golpes por nome"
            />
          </div>

          <select
            className="select-control"
            style={{ height: 40 }}
            value={selectedGroup}
            onChange={(e) => {
              setSelectedGroup(e.target.value);
              setVisibleLimit(50);
            }}
            aria-label="Filtrar golpes por versão de jogo"
          >
            <option value="all">Todas as versões</option>
            {availableVersionGroups.map((vg) => (
              <option key={vg} value={vg}>
                {formatSlug(vg)}
              </option>
            ))}
          </select>

          <div className="filter-strip">
            {METHOD_FILTERS.map((method) => (
              <button
                key={method}
                type="button"
                className="filter-chip"
                aria-pressed={selectedMethod === method}
                onClick={() => {
                  setSelectedMethod(method);
                  setVisibleLimit(50);
                }}
              >
                {method === 'all' ? 'Todos' : translateLearnMethod(method)}
              </button>
            ))}
          </div>
        </div>

        {filteredMoves.length === 0 ? (
          <p style={{ color: 'var(--ink-secondary)', padding: '1rem 0' }}>
            Nenhum golpe corresponde aos filtros selecionados.
          </p>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Golpe</th>
                  <th>Método</th>
                  <th>Nível</th>
                  <th style={{ textAlign: 'right' }}>Detalhes</th>
                </tr>
              </thead>
              <tbody>
                {displayedMoves.map((move) => {
                  const isOpen = expandedMove === move.name;
                  const detail = moveDetails[move.name];
                  return (
                    <Fragment key={`${move.name}-${move.effectiveMethod}`}>
                      <tr
                        className="move-row-clickable"
                        onClick={() => toggleMoveExpand(move)}
                      >
                        <td style={{ fontWeight: 600 }}>{move.displayName}</td>
                        <td>{translateLearnMethod(move.effectiveMethod)}</td>
                        <td className="mono">
                          {move.effectiveMethod === 'level-up' && move.effectiveLevel > 0
                            ? `Nv. ${move.effectiveLevel}`
                            : '—'}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button
                            type="button"
                            className="text-action-btn"
                            aria-expanded={isOpen}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleMoveExpand(move);
                            }}
                          >
                            {isOpen ? 'Ocultar' : 'Ver dados'}
                          </button>
                        </td>
                      </tr>
                      {isOpen && (
                        <tr>
                          <td colSpan={4} style={{ padding: 0 }}>
                            <div className="move-detail-drawer">
                              {loadingMove === move.name ? (
                                <span style={{ color: 'var(--ink-muted)', fontSize: '0.88rem' }}>
                                  Consultando PokéAPI /move/{move.name}...
                                </span>
                              ) : detail ? (
                                <>
                                  <div className="move-detail-metrics">
                                    <TypeBadge type={detail.type} size="sm" />
                                    <span className="ability-tag">
                                      {translateDamageClass(detail.damageClass)}
                                    </span>
                                    <span>
                                      Poder:{' '}
                                      <strong className="mono">
                                        {detail.power ?? '—'}
                                      </strong>
                                    </span>
                                    <span>
                                      Precisão:{' '}
                                      <strong className="mono">
                                        {detail.accuracy ? `${detail.accuracy}%` : '—'}
                                      </strong>
                                    </span>
                                    <span>
                                      PP:{' '}
                                      <strong className="mono">
                                        {detail.pp ?? '—'}
                                      </strong>
                                    </span>
                                    {detail.priority !== 0 && (
                                      <span>
                                        Prioridade:{' '}
                                        <strong className="mono">
                                          {detail.priority > 0
                                            ? `+${detail.priority}`
                                            : detail.priority}
                                        </strong>
                                      </span>
                                    )}
                                  </div>
                                  <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
                                    {detail.effect}
                                  </p>
                                </>
                              ) : (
                                <span style={{ color: 'var(--danger)', fontSize: '0.88rem' }}>
                                  {moveError || 'Detalhes indisponíveis.'}
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {visibleLimit < filteredMoves.length && (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '0.5rem' }}>
            <button
              type="button"
              className="secondary-btn"
              onClick={() => setVisibleLimit((prev) => prev + 50)}
            >
              Mostrar mais golpes ({filteredMoves.length - visibleLimit} restantes)
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

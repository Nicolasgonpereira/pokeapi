'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import {
  getAllPokemonIndex,
  getPokemonIdsByType,
  getPokemonSummariesBatch,
  seedSummaryCache,
} from '../lib/pokeapi.client';
import {
  ALL_TYPES,
  GENERATIONS,
  TYPE_META,
} from '../lib/pokemon-meta';
import type {
  PokemonSummary,
  PokemonTypeName,
} from '../lib/types';
import PokemonCard from './PokemonCard';
import TypeIcon from './TypeIcon';

const PAGE_SIZE = 24;

type SortOption = 'id-asc' | 'name-asc' | 'name-desc' | 'bst-desc';

interface CatalogExplorerProps {
  initialPokemon: PokemonSummary[];
  totalCount: number;
  initialPage: number;
}

interface ParsedCatalogParams {
  query: string;
  types: PokemonTypeName[];
  gen: number | null;
  sort: SortOption;
  shiny: boolean;
  page: number;
}

function parseCatalogParams(params: URLSearchParams): ParsedCatalogParams {
  const query = params.get('q') || '';
  const types = (params.get('type') || '')
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter((t): t is PokemonTypeName => ALL_TYPES.includes(t as PokemonTypeName))
    .slice(0, 2);
  const rawGen = Number(params.get('gen'));
  const gen = Number.isInteger(rawGen) && rawGen >= 1 && rawGen <= 9 ? rawGen : null;
  const rawSort = params.get('sort') as SortOption | null;
  const sort: SortOption =
    rawSort && ['id-asc', 'name-asc', 'name-desc', 'bst-desc'].includes(rawSort)
      ? rawSort
      : 'id-asc';
  const shiny = params.get('shiny') === '1';
  const rawPage = Number(params.get('page'));
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  return { query, types, gen, sort, shiny, page };
}

function buildCatalogQueryString(state: {
  q: string;
  types: PokemonTypeName[];
  gen: number | null;
  sort: SortOption;
  shiny: boolean;
  page: number;
}): string {
  const params = new URLSearchParams();
  if (state.q) params.set('q', state.q);
  if (state.types.length > 0) params.set('type', state.types.join(','));
  if (state.gen !== null) params.set('gen', String(state.gen));
  if (state.sort !== 'id-asc') params.set('sort', state.sort);
  if (state.shiny) params.set('shiny', '1');
  if (state.page > 1) params.set('page', String(state.page));
  return params.toString();
}

function getPaginationRange(
  current: number,
  total: number
): Array<number | 'ellipsis'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const items: Array<number | 'ellipsis'> = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(total - 1, current + 1);

  if (left > 2) items.push('ellipsis');
  for (let p = left; p <= right; p++) {
    items.push(p);
  }
  if (right < total - 1) items.push('ellipsis');
  items.push(total);
  return items;
}

function SkeletonGrid({ count = 12 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="skeleton-card" aria-hidden="true">
          <div className="skeleton-block" style={{ height: 158 }} />
          <div className="skeleton-block" style={{ height: 22, width: '62%' }} />
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            <div className="skeleton-block" style={{ height: 23, width: 72, borderRadius: 999 }} />
            <div className="skeleton-block" style={{ height: 23, width: 64, borderRadius: 999 }} />
          </div>
          <div className="skeleton-block" style={{ height: 28, marginTop: '0.25rem' }} />
        </div>
      ))}
    </>
  );
}

export default function CatalogExplorer({
  initialPokemon,
  totalCount,
  initialPage,
}: CatalogExplorerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchParamsString = searchParams.toString();

  const initialParsed = useMemo(
    () => parseCatalogParams(new URLSearchParams(searchParamsString)),
    // Intentionally compute initial state once from initial mount URL
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [items, setItems] = useState<PokemonSummary[]>(initialPokemon);
  const [searchInput, setSearchInput] = useState(initialParsed.query);
  const [searchQuery, setSearchQuery] = useState(
    initialParsed.query.trim().toLowerCase()
  );
  const [selectedTypes, setSelectedTypes] = useState<PokemonTypeName[]>(
    initialParsed.types
  );
  const [selectedGen, setSelectedGen] = useState<number | null>(initialParsed.gen);
  const [sortBy, setSortBy] = useState<SortOption>(initialParsed.sort);
  const [shinyMode, setShinyMode] = useState(initialParsed.shiny);
  const [currentPage, setCurrentPage] = useState<number>(initialPage);

  const [matchedCount, setMatchedCount] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const lastWrittenQsRef = useRef<string>(
    buildCatalogQueryString({
      q: initialParsed.query.trim().toLowerCase(),
      types: initialParsed.types,
      gen: initialParsed.gen,
      sort: initialParsed.sort,
      shiny: initialParsed.shiny,
      page: initialPage,
    })
  );

  // Seed browser LRU cache with SSR-rendered items immediately
  useEffect(() => {
    seedSummaryCache(initialPokemon);
  }, [initialPokemon]);

  // Debounce search text; reset page to 1 when search term changes
  useEffect(() => {
    const trimmed = searchInput.trim().toLowerCase();
    if (trimmed === searchQuery) return;
    const timer = window.setTimeout(() => {
      setSearchQuery(trimmed);
      setCurrentPage(1);
    }, 260);
    return () => window.clearTimeout(timer);
  }, [searchInput, searchQuery]);

  // Sync external URL changes (e.g., clicking Home logo, Type badge links, Back/Forward)
  useEffect(() => {
    if (searchParamsString === lastWrittenQsRef.current) return;
    const parsed = parseCatalogParams(new URLSearchParams(searchParamsString));
    lastWrittenQsRef.current = searchParamsString;
    const timer = window.setTimeout(() => {
      setSearchInput(parsed.query);
      setSearchQuery(parsed.query.trim().toLowerCase());
      setSelectedTypes(parsed.types);
      setSelectedGen(parsed.gen);
      setSortBy(parsed.sort);
      setShinyMode(parsed.shiny);
      setCurrentPage(parsed.page);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [searchParamsString]);

  const hasActiveFilters =
    searchQuery.length > 0 || selectedTypes.length > 0 || selectedGen !== null;

  const isDefaultView = !hasActiveFilters && sortBy === 'id-asc';

  const currentQueryString = useMemo(
    () =>
      buildCatalogQueryString({
        q: searchQuery,
        types: selectedTypes,
        gen: selectedGen,
        sort: sortBy,
        shiny: shinyMode,
        page: currentPage,
      }),
    [searchQuery, selectedTypes, selectedGen, sortBy, shinyMode, currentPage]
  );

  // Keep URL query string synchronized with active filters & page
  useEffect(() => {
    if (currentQueryString === lastWrittenQsRef.current) return;
    lastWrittenQsRef.current = currentQueryString;
    const target = currentQueryString ? `/?${currentQueryString}` : '/';
    router.replace(target, { scroll: false });
  }, [currentQueryString, router]);

  const fetchCatalogPage = useCallback(
    async (
      query: string,
      types: PokemonTypeName[],
      genId: number | null,
      sort: SortOption,
      page: number
    ) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      // Reuse SSR payload when returning to the exact initially rendered default page
      if (
        !query &&
        types.length === 0 &&
        genId === null &&
        sort === 'id-asc' &&
        page === initialPage
      ) {
        setMatchedCount(null);
        setItems(initialPokemon);
        setErrorMsg(null);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setMatchedCount(null);
      setErrorMsg(null);

      try {
        const index = await getAllPokemonIndex();
        if (controller.signal.aborted) return;

        let typeAllowedIds: Set<number> | null = null;
        if (types.length > 0) {
          const sets = await Promise.all(types.map((t) => getPokemonIdsByType(t)));
          if (controller.signal.aborted) return;
          typeAllowedIds = new Set<number>();
          for (const id of sets[0]) {
            if (sets.every((s) => s.has(id))) {
              typeAllowedIds.add(id);
            }
          }
        }

        const genMeta = genId ? GENERATIONS.find((g) => g.id === genId) || null : null;
        const cleanQuery = query.replace(/^#/, '');
        const numericQuery = /^\d+$/.test(cleanQuery) ? Number(cleanQuery) : null;

        let filtered = index.filter((entry) => {
          if (typeAllowedIds && !typeAllowedIds.has(entry.id)) return false;
          if (genMeta && (entry.id < genMeta.minId || entry.id > genMeta.maxId)) {
            return false;
          }
          if (cleanQuery) {
            if (numericQuery !== null) {
              return (
                entry.id === numericQuery || String(entry.id).startsWith(cleanQuery)
              );
            }
            return entry.name.toLowerCase().includes(cleanQuery);
          }
          return true;
        });

        if (sort === 'id-asc') {
          filtered = [...filtered].sort((a, b) => a.id - b.id);
        } else if (sort === 'name-asc') {
          filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name));
        } else if (sort === 'name-desc') {
          filtered = [...filtered].sort((a, b) => b.name.localeCompare(a.name));
        }

        const maxPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
        const safePage = Math.min(page, maxPages);
        if (safePage !== page) {
          setCurrentPage(safePage);
        }

        setMatchedCount(filtered.length);
        const start = (safePage - 1) * PAGE_SIZE;
        const sliceToLoad = filtered.slice(start, start + PAGE_SIZE);

        const batch = await getPokemonSummariesBatch(
          sliceToLoad.map((i) => i.name),
          8,
          controller.signal
        );
        if (controller.signal.aborted) return;

        setItems(batch);
      } catch (err) {
        if (controller.signal.aborted) return;
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Não foi possível consultar a PokéAPI agora.'
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    [initialPokemon, initialPage]
  );

  // Fetch when filters, sort, or page change
  const isFirstRender = useRef(true);
  useEffect(() => {
    const isInitial = isFirstRender.current;
    if (isInitial) {
      isFirstRender.current = false;
      if (!hasActiveFilters && sortBy === 'id-asc') {
        return;
      }
    }
    const timer = window.setTimeout(() => {
      void fetchCatalogPage(searchQuery, selectedTypes, selectedGen, sortBy, currentPage);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [
    searchQuery,
    selectedTypes,
    selectedGen,
    sortBy,
    currentPage,
    fetchCatalogPage,
    hasActiveFilters,
  ]);

  // Sort currently displayed page by BST when selected
  const visibleItems = useMemo(() => {
    if (sortBy === 'bst-desc') {
      return [...items].sort((a, b) => b.bst - a.bst || a.id - b.id);
    }
    return items;
  }, [items, sortBy]);

  const totalMatching = matchedCount !== null ? matchedCount : totalCount;
  const totalPages = Math.max(1, Math.ceil(totalMatching / PAGE_SIZE));
  const rangeStart = totalMatching === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(totalMatching, rangeStart + visibleItems.length - 1);
  const paginationItems = getPaginationRange(currentPage, totalPages);

  function goToPage(page: number) {
    const target = Math.max(1, Math.min(totalPages, page));
    if (target === currentPage) return;
    setCurrentPage(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function toggleTypeFilter(type: PokemonTypeName) {
    setSelectedTypes((prev) => {
      if (prev.includes(type)) return prev.filter((t) => t !== type);
      if (prev.length >= 2) return [prev[1], type];
      return [...prev, type];
    });
    setCurrentPage(1);
  }

  function handleGenChange(genId: number | null) {
    setSelectedGen((prev) => (prev === genId ? null : genId));
    setCurrentPage(1);
  }

  function handleSortChange(nextSort: SortOption) {
    setSortBy(nextSort);
    setCurrentPage(1);
  }

  function clearAllFilters() {
    setSearchInput('');
    setSearchQuery('');
    setSelectedTypes([]);
    setSelectedGen(null);
    setSortBy('id-asc');
    setCurrentPage(1);
  }

  return (
    <section>
      <div className="catalog-masthead">
        <div>
          <div className="masthead-brand-row">
            <img
              src="/pokedexlogo.png"
              alt="Pokédex"
              className="masthead-logo"
              width={144}
              height={46}
            />
            <h1 className="masthead-title">Enciclopédia</h1>
          </div>
          <p className="masthead-lead">
            Catálogo enciclopédico completo da PokéAPI v2. Pesquise por nome ou
            número, combine até dois tipos, filtre por geração e abra o dossiê
            completo de cada espécie.
          </p>
        </div>

        <div className="masthead-metrics">
          <div className="masthead-metric">
            <span className="masthead-metric-val">{totalCount}</span>
            <span className="masthead-metric-lbl">Espécies &amp; formas</span>
          </div>
          <div className="masthead-metric">
            <span className="masthead-metric-val">18</span>
            <span className="masthead-metric-lbl">Tipos elementais</span>
          </div>
          <div className="masthead-metric">
            <span className="masthead-metric-val">IX</span>
            <span className="masthead-metric-lbl">Gerações</span>
          </div>
        </div>
      </div>

      <div className="filter-panel" role="search" aria-label="Filtros do catálogo Pokémon">
        <div className="filter-top-row">
          <div className="search-box">
            <span className="search-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </span>
            <input
              type="search"
              className="search-input"
              placeholder="Buscar nome ou #ID..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Buscar Pokémon por nome ou número"
            />
            {searchInput && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => {
                  setSearchInput('');
                  setSearchQuery('');
                  setCurrentPage(1);
                }}
                aria-label="Limpar busca"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>

          <select
            className="select-control"
            value={sortBy}
            onChange={(e) => handleSortChange(e.target.value as SortOption)}
            aria-label="Ordenar resultados"
          >
            <option value="id-asc">Ordenar: Número #</option>
            <option value="name-asc">Ordenar: Nome A–Z</option>
            <option value="name-desc">Ordenar: Nome Z–A</option>
            <option value="bst-desc">Ordenar: Maior BST</option>
          </select>

          <button
            type="button"
            className="toggle-pill"
            aria-pressed={shinyMode}
            onClick={() => setShinyMode((prev) => !prev)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m12 3 1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3Z" />
            </svg>
            <span>Shiny</span>
          </button>
        </div>

        <div className="filter-group">
          <div className="filter-group-header">
            <span>Tipos (selecione até 2 para combinar)</span>
            {selectedTypes.length > 0 && (
              <button
                type="button"
                className="text-action-btn"
                onClick={() => {
                  setSelectedTypes([]);
                  setCurrentPage(1);
                }}
              >
                Limpar tipos
              </button>
            )}
          </div>
          <div className="filter-strip">
            {ALL_TYPES.map((type) => {
              const meta = TYPE_META[type];
              const active = selectedTypes.includes(type);
              return (
                <button
                  key={type}
                  type="button"
                  className="filter-chip type-chip"
                  aria-pressed={active}
                  style={
                    {
                      '--chip-bg': meta.color,
                      '--chip-fg': meta.textColor,
                    } as CSSProperties
                  }
                  onClick={() => toggleTypeFilter(type)}
                >
                  <TypeIcon type={type} size={12} />
                  <span>{meta.labelPt}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="filter-group">
          <div className="filter-group-header">
            <span>Geração</span>
            {selectedGen !== null && (
              <button
                type="button"
                className="text-action-btn"
                onClick={() => {
                  setSelectedGen(null);
                  setCurrentPage(1);
                }}
              >
                Todas gerações
              </button>
            )}
          </div>
          <div className="filter-strip">
            <button
              type="button"
              className="filter-chip"
              aria-pressed={selectedGen === null}
              onClick={() => {
                setSelectedGen(null);
                setCurrentPage(1);
              }}
            >
              Todas
            </button>
            {GENERATIONS.map((gen) => (
              <button
                key={gen.id}
                type="button"
                className="filter-chip"
                aria-pressed={selectedGen === gen.id}
                onClick={() => handleGenChange(gen.id)}
              >
                {gen.label} · {gen.region}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="results-bar">
        <p className="results-count" aria-live="polite">
          {isLoading ? (
            matchedCount !== null ? (
              <>
                Carregando página <strong>{currentPage}</strong> ({matchedCount}{' '}
                resultados)...
              </>
            ) : (
              <>Buscando Pokémon na PokéAPI...</>
            )
          ) : totalMatching === 0 ? (
            <>Nenhum resultado encontrado</>
          ) : (
            <>
              Exibindo <strong>{rangeStart}–{rangeEnd}</strong> de{' '}
              <strong>{totalMatching}</strong> resultados · Página{' '}
              <strong>{currentPage}</strong> de <strong>{totalPages}</strong>
              {sortBy === 'bst-desc' && ' (ordenados nesta página)'}
            </>
          )}
        </p>

        {(!isDefaultView || currentPage > 1) && (
          <div className="active-filters">
            {selectedTypes.map((type) => (
              <button
                key={type}
                type="button"
                className="active-filter-pill"
                onClick={() => toggleTypeFilter(type)}
                aria-label={`Remover filtro de tipo ${TYPE_META[type].labelPt}`}
              >
                <span>{TYPE_META[type].labelPt}</span>
                <span aria-hidden="true">×</span>
              </button>
            ))}
            {selectedGen !== null && (
              <button
                type="button"
                className="active-filter-pill"
                onClick={() => {
                  setSelectedGen(null);
                  setCurrentPage(1);
                }}
                aria-label={`Remover filtro de geração ${selectedGen}`}
              >
                <span>Gen {selectedGen}</span>
                <span aria-hidden="true">×</span>
              </button>
            )}
            <button
              type="button"
              className="text-action-btn"
              onClick={clearAllFilters}
            >
              Resetar filtros
            </button>
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="state-panel" role="alert" style={{ marginBottom: '1.25rem' }}>
          <h2>Falha ao consultar a PokéAPI</h2>
          <p>{errorMsg}</p>
          <button
            type="button"
            className="primary-btn"
            onClick={() =>
              fetchCatalogPage(
                searchQuery,
                selectedTypes,
                selectedGen,
                sortBy,
                currentPage
              )
            }
          >
            Tentar novamente
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="specimen-grid" aria-busy="true" aria-label="Carregando resultados">
          <SkeletonGrid count={12} />
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="state-panel">
          <h2>Nenhum Pokémon encontrado</h2>
          <p>
            Nenhum resultado corresponde à combinação atual de busca, tipo e
            geração. Tente remover um dos filtros para expandir a pesquisa.
          </p>
          <button type="button" className="primary-btn" onClick={clearAllFilters}>
            Limpar todos os filtros
          </button>
        </div>
      ) : (
        <div className="specimen-grid">
          {visibleItems.map((pokemon, idx) => (
            <PokemonCard
              key={`${pokemon.id}-${pokemon.name}`}
              pokemon={pokemon}
              shiny={shinyMode}
              index={idx}
              returnQuery={currentQueryString}
            />
          ))}
        </div>
      )}

      {!isLoading && visibleItems.length > 0 && totalPages > 1 && (
        <nav className="pagination-bar" aria-label="Paginação do catálogo">
          <button
            type="button"
            className="pagination-btn pagination-nav-btn"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage <= 1}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            <span>Anterior</span>
          </button>

          <div className="pagination-numbers">
            {paginationItems.map((item, idx) =>
              item === 'ellipsis' ? (
                <span key={`ellipsis-${idx}`} className="pagination-ellipsis" aria-hidden="true">
                  …
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  className={`pagination-btn ${
                    item === currentPage ? 'pagination-btn-active' : ''
                  }`}
                  aria-current={item === currentPage ? 'page' : undefined}
                  aria-label={`Página ${item}`}
                  onClick={() => goToPage(item)}
                >
                  {item}
                </button>
              )
            )}
          </div>

          <button
            type="button"
            className="pagination-btn pagination-nav-btn"
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage >= totalPages}
          >
            <span>Próxima</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </nav>
      )}
    </section>
  );
}

'use client';

import Link from 'next/link';
import { formatDexId } from '../lib/pokemon-meta';
import type { EvolutionNode, PokemonVariety } from '../lib/types';

interface DossierEvolutionTabProps {
  evolutionChain: EvolutionNode | null;
  varieties: PokemonVariety[];
  currentName: string;
  currentSpeciesName: string;
}

function EvolutionTreeNode({
  node,
  currentSpeciesName,
}: {
  node: EvolutionNode;
  currentSpeciesName: string;
}) {
  const isCurrent = node.name === currentSpeciesName;

  return (
    <div className="evo-node-group">
      <Link
        href={`/pokemon/${node.name}`}
        className={`evo-node-card ${isCurrent ? 'evo-node-current' : ''}`}
      >
        <span className="evo-node-id">{formatDexId(node.id)}</span>
        <img
          src={node.artwork}
          alt={node.displayName}
          className="evo-node-img"
          loading="lazy"
          onError={(e) => {
            const target = e.currentTarget;
            if (target.dataset.fallback) return;
            target.dataset.fallback = '1';
            target.src = '/pokebola.webp';
          }}
        />
        <span className="evo-node-name">{node.displayName}</span>
      </Link>

      {node.evolvesTo.length >= 4 ? (
        <>
          <div className="evo-arrow-block evo-arrow-branch" aria-hidden="true">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </div>
          <div className="evo-branch-grid">
          {node.evolvesTo.map((child) => {
            const labels = child.triggers.flatMap((t) => t.labels).slice(0, 2);
            const isChildCurrent = child.name === currentSpeciesName;
            return (
              <Link
                key={child.name}
                href={`/pokemon/${child.name}`}
                className={`evo-branch-card ${isChildCurrent ? 'evo-node-current' : ''}`}
              >
                <span className="evo-node-id">{formatDexId(child.id)}</span>
                <img
                  src={child.artwork}
                  alt={child.displayName}
                  className="evo-node-img"
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (target.dataset.fallback) return;
                    target.dataset.fallback = '1';
                    target.src = '/pokebola.webp';
                  }}
                />
                <span className="evo-node-name">{child.displayName}</span>
                {labels.length > 0 && (
                  <div className="evo-branch-triggers">
                    {labels.map((label, idx) => (
                      <span key={idx} className="evo-trigger-pill">
                        {label}
                      </span>
                    ))}
                  </div>
                )}
              </Link>
            );
          })}
          </div>
        </>
      ) : node.evolvesTo.length > 0 ? (
        <div className="evo-children-stack">
          {node.evolvesTo.map((child) => (
            <div key={child.name} className="evo-node-group">
              <div className="evo-arrow-block">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
                {child.triggers.flatMap((t) => t.labels).length > 0 ? (
                  child.triggers
                    .flatMap((t) => t.labels)
                    .slice(0, 3)
                    .map((label, idx) => (
                      <span key={idx} className="evo-trigger-pill">
                        {label}
                      </span>
                    ))
                ) : (
                  <span className="evo-trigger-pill">Evolução especial</span>
                )}
              </div>
              <EvolutionTreeNode
                node={child}
                currentSpeciesName={currentSpeciesName}
              />
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default function DossierEvolutionTab({
  evolutionChain,
  varieties,
  currentName,
  currentSpeciesName,
}: DossierEvolutionTabProps) {
  const hasMultipleForms = varieties.length > 1;

  return (
    <div className="tab-panel">
      <section className="data-section">
        <div className="data-section-header">
          <h2 className="data-section-title">Linha Evolutiva</h2>
          <span style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
            Clique em qualquer estágio para abrir o dossiê
          </span>
        </div>

        {evolutionChain ? (
          evolutionChain.evolvesTo.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
              <div className="evo-tree">
                <EvolutionTreeNode
                  node={evolutionChain}
                  currentSpeciesName={currentSpeciesName}
                />
              </div>
              <p style={{ color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>
                Este Pokémon não possui evoluções nem pré-evoluções registradas.
              </p>
            </div>
          ) : (
            <div className="evo-tree">
              <EvolutionTreeNode
                node={evolutionChain}
                currentSpeciesName={currentSpeciesName}
              />
            </div>
          )
        ) : (
          <p style={{ color: 'var(--ink-secondary)' }}>
            Cadeia evolutiva não disponível na PokéAPI para esta entrada.
          </p>
        )}
      </section>

      <section className="data-section">
        <div className="data-section-header">
          <h2 className="data-section-title">Formas &amp; Variedades</h2>
          <span style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
            {varieties.length}{' '}
            {varieties.length === 1 ? 'forma registrada' : 'formas registradas'}
          </span>
        </div>

        {hasMultipleForms ? (
          <div className="forms-grid">
            {varieties.map((form) => {
              const active = form.name === currentName;
              return (
                <Link
                  key={form.name}
                  href={`/pokemon/${form.name}`}
                  className={`form-card ${active ? 'form-card-active' : ''}`}
                >
                  <img
                    src={form.artwork}
                    alt={form.displayName}
                    onError={(e) => {
                      const target = e.currentTarget;
                      if (target.dataset.fallback) return;
                      target.dataset.fallback = '1';
                      target.src = '/pokebola.webp';
                    }}
                  />
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.92rem' }}>
                    {form.displayName}
                  </span>
                  <span style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                    {form.isDefault ? 'Forma padrão' : 'Variedade especial'}
                  </span>
                </Link>
              );
            })}
          </div>
        ) : (
          <p style={{ color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>
            Esta espécie não possui formas regionais, Mega Evoluções ou variedades
            alternativas cadastradas na PokéAPI.
          </p>
        )}
      </section>
    </div>
  );
}

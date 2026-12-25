'use client';

import { useEffect, useState } from 'react';
import { getPokemonEncounters } from '../lib/pokeapi.client';
import { translateEggGroup, translateEncounterMethod, translateGrowthRate } from '../lib/pokemon-meta';
import type { EncounterGroup, PokemonSpeciesData } from '../lib/types';

interface DossierBreedingEncountersTabProps {
  pokemonId: number;
  species: PokemonSpeciesData;
}

export default function DossierBreedingEncountersTab({
  pokemonId,
  species,
}: DossierBreedingEncountersTabProps) {
  const [encounters, setEncounters] = useState<EncounterGroup[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedVersion, setSelectedVersion] = useState<string>('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await getPokemonEncounters(pokemonId);
        if (!active) return;
        setEncounters(data);
        if (data.length > 0) setSelectedVersion(data[0].version);
      } catch {
        if (!active) return;
        setError('Não foi possível carregar os locais de encontro agora.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [pokemonId]);

  const isGenderless = species.genderRate < 0;
  const femalePercent = isGenderless ? 0 : (species.genderRate / 8) * 100;
  const malePercent = isGenderless ? 0 : 100 - femalePercent;
  const hatchSteps = species.hatchCounter ? (species.hatchCounter + 1) * 255 : null;
  const activeGroup = encounters?.find((g) => g.version === selectedVersion) || null;

  return (
    <div className="tab-panel">
      <div className="two-col-grid">
        <section className="data-section">
          <h2 className="data-section-title">Criação (Breeding)</h2>
          <div className="kv-grid">
            <div className="kv-item">
              <span className="kv-label">Grupos de Ovo</span>
              <span className="kv-value">
                {species.eggGroups.length > 0
                  ? species.eggGroups.map(translateEggGroup).join(', ')
                  : '—'}
              </span>
            </div>
            <div className="kv-item">
              <span className="kv-label">Ciclos de Eclosão</span>
              <span className="kv-value mono">
                {species.hatchCounter != null ? `${species.hatchCounter}` : '—'}
              </span>
            </div>
            <div className="kv-item">
              <span className="kv-label">Passos para Chocar</span>
              <span className="kv-value mono">
                {hatchSteps != null ? `${hatchSteps.toLocaleString('pt-BR')} passos` : '—'}
              </span>
            </div>
            <div className="kv-item">
              <span className="kv-label">Diferença de Gênero</span>
              <span className="kv-value">
                {species.hasGenderDifferences ? 'Sim (visual)' : 'Não'}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--ink)' }}>
              Proporção de Gênero
            </span>
            {isGenderless ? (
              <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
                Espécie sem gênero definido (Genderless).
              </p>
            ) : (
              <>
                <div className="gender-bar" role="img" aria-label={`${malePercent}% macho, ${femalePercent}% fêmea`}>
                  <div className="gender-male" style={{ width: `${malePercent}%` }} />
                  <div className="gender-female" style={{ width: `${femalePercent}%` }} />
                </div>
                <div className="gender-legend">
                  <span>
                    Macho: <strong className="mono">{malePercent.toFixed(1)}%</strong>
                  </span>
                  <span>
                    Fêmea: <strong className="mono">{femalePercent.toFixed(1)}%</strong>
                  </span>
                </div>
              </>
            )}
          </div>
        </section>

        <section className="data-section">
          <h2 className="data-section-title">Captura &amp; Treinamento</h2>
          <div className="kv-grid">
            <div className="kv-item">
              <span className="kv-label">Taxa de Captura</span>
              <span className="kv-value mono">
                {species.captureRate} / 255
              </span>
            </div>
            <div className="kv-item">
              <span className="kv-label">Felicidade Base</span>
              <span className="kv-value mono">
                {species.baseHappiness != null ? species.baseHappiness : '—'}
              </span>
            </div>
            <div className="kv-item">
              <span className="kv-label">Taxa de Crescimento</span>
              <span className="kv-value">{translateGrowthRate(species.growthRate)}</span>
            </div>
            <div className="kv-item">
              <span className="kv-label">Formas Trocáveis</span>
              <span className="kv-value">
                {species.formsSwitchable ? 'Sim' : 'Não'}
              </span>
            </div>
          </div>
        </section>
      </div>

      <section className="data-section">
        <div className="data-section-header">
          <h2 className="data-section-title">Encontros Selvagens</h2>
          {encounters && encounters.length > 0 && (
            <select
              className="select-control"
              style={{ height: 38 }}
              value={selectedVersion}
              onChange={(e) => setSelectedVersion(e.target.value)}
              aria-label="Selecionar jogo para ver encontros"
            >
              {encounters.map((g) => (
                <option key={g.version} value={g.version}>
                  Versão: {g.version} ({g.locations.length})
                </option>
              ))}
            </select>
          )}
        </div>

        {loading ? (
          <p style={{ color: 'var(--ink-muted)' }}>
            Carregando locais de encontro diretamente da PokéAPI...
          </p>
        ) : error ? (
          <p style={{ color: 'var(--danger)' }}>{error}</p>
        ) : !encounters || encounters.length === 0 ? (
          <p style={{ color: 'var(--ink-secondary)' }}>
            Nenhum encontro selvagem registrado na PokéAPI para este Pokémon (pode
            ser inicial, fóssil, evolução exclusiva, lendário de evento ou forma especial).
          </p>
        ) : activeGroup ? (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Local</th>
                  <th>Método</th>
                  <th>Nível</th>
                  <th style={{ textAlign: 'right' }}>Chance</th>
                </tr>
              </thead>
              <tbody>
                {activeGroup.locations.flatMap((loc) =>
                  loc.entries.map((entry, idx) => (
                    <tr key={`${loc.locationName}-${entry.method}-${idx}`}>
                      <td style={{ fontWeight: idx === 0 ? 600 : 400 }}>
                        {idx === 0 ? loc.locationName : ''}
                      </td>
                      <td>{translateEncounterMethod(entry.method)}</td>
                      <td className="mono">
                        {entry.minLevel === entry.maxLevel
                          ? `Nv. ${entry.minLevel}`
                          : `Nv. ${entry.minLevel}–${entry.maxLevel}`}
                      </td>
                      <td className="mono" style={{ textAlign: 'right', fontWeight: 700 }}>
                        {entry.chance}%
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </div>
  );
}

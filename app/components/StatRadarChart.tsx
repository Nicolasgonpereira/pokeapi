import { STAT_META } from '../lib/pokemon-meta';
import type { PokemonStat } from '../lib/types';

interface StatRadarChartProps {
  stats: PokemonStat[];
  accentColor: string;
  pokemonName: string;
}

const ORDER: PokemonStat['key'][] = [
  'hp',
  'attack',
  'defense',
  'speed',
  'special-defense',
  'special-attack',
];

const MAX_STAT_SCALE = 180;

export default function StatRadarChart({
  stats,
  accentColor,
  pokemonName,
}: StatRadarChartProps) {
  const size = 280;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 94;

  const angleFor = (index: number) => (Math.PI * 2 * index) / 6 - Math.PI / 2;

  const pointFor = (index: number, ratio: number) => {
    const angle = angleFor(index);
    return {
      x: cx + Math.cos(angle) * radius * ratio,
      y: cy + Math.sin(angle) * radius * ratio,
    };
  };

  const rings = [0.25, 0.5, 0.75, 1];

  const orderedStats = ORDER.map((key) => {
    const found = stats.find((s) => s.key === key);
    return {
      key,
      label: STAT_META[key].shortLabel,
      value: found?.baseStat ?? 0,
    };
  });

  const dataPolygon = orderedStats
    .map((stat, i) => {
      const ratio = Math.min(1, Math.max(0.06, stat.value / MAX_STAT_SCALE));
      const p = pointFor(i, ratio);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="radar-wrap">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-labelledby={`radar-title-${pokemonName}`}
        style={{ maxWidth: '100%', height: 'auto' }}
      >
        <title id={`radar-title-${pokemonName}`}>
          Gráfico radar de atributos base de {pokemonName}:{' '}
          {orderedStats.map((s) => `${s.label} ${s.value}`).join(', ')}
        </title>

        {rings.map((ring) => {
          const pts = ORDER.map((_, i) => {
            const p = pointFor(i, ring);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          }).join(' ');
          return (
            <polygon
              key={ring}
              points={pts}
              fill={ring === 1 ? 'var(--bg-elevated)' : 'none'}
              stroke="var(--border-strong)"
              strokeWidth={ring === 1 ? 1.2 : 0.8}
              strokeOpacity={ring === 1 ? 0.9 : 0.55}
            />
          );
        })}

        {ORDER.map((_, i) => {
          const outer = pointFor(i, 1);
          return (
            <line
              key={i}
              x1={cx}
              y1={cy}
              x2={outer.x}
              y2={outer.y}
              stroke="var(--border-strong)"
              strokeWidth="0.8"
              strokeOpacity="0.6"
            />
          );
        })}

        <polygon
          points={dataPolygon}
          fill={accentColor}
          fillOpacity="0.26"
          stroke={accentColor}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {orderedStats.map((stat, i) => {
          const ratio = Math.min(1, Math.max(0.06, stat.value / MAX_STAT_SCALE));
          const dp = pointFor(i, ratio);
          const lp = pointFor(i, 1.26);
          return (
            <g key={stat.key}>
              <circle
                cx={dp.x}
                cy={dp.y}
                r="4"
                fill={accentColor}
                stroke="var(--surface)"
                strokeWidth="1.5"
              />
              <text
                x={lp.x}
                y={lp.y - 5}
                textAnchor="middle"
                dominantBaseline="central"
                fill="var(--ink-secondary)"
                fontSize="11"
                fontWeight="700"
                fontFamily="var(--font-body)"
              >
                {stat.label}
              </text>
              <text
                x={lp.x}
                y={lp.y + 9}
                textAnchor="middle"
                dominantBaseline="central"
                fill="var(--ink)"
                fontSize="11"
                fontWeight="700"
                fontFamily="var(--font-mono)"
              >
                {stat.value}
              </text>
            </g>
          );
        })}
      </svg>
      <span style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
        Escala máxima: {MAX_STAT_SCALE} pontos por atributo
      </span>
    </div>
  );
}

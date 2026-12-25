import { TYPE_META } from '../lib/pokemon-meta';
import type { PokemonTypeName } from '../lib/types';
import TypeIcon from './TypeIcon';

interface TypeBadgeProps {
  type: PokemonTypeName;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export default function TypeBadge({
  type,
  size = 'md',
  showIcon = true,
}: TypeBadgeProps) {
  const meta = TYPE_META[type];
  const sizeClass =
    size === 'sm' ? 'type-badge-sm' : size === 'lg' ? 'type-badge-lg' : '';

  return (
    <span
      className={`type-badge ${sizeClass}`.trim()}
      style={{
        backgroundColor: meta.color,
        color: meta.textColor,
      }}
    >
      {showIcon && <TypeIcon type={type} size={size === 'sm' ? 11 : size === 'lg' ? 14 : 12} />}
      <span>{meta.labelPt}</span>
    </span>
  );
}

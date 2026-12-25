export default function PokemonLoading() {
  return (
    <div style={{ paddingTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }} aria-busy="true" aria-label="Carregando dossiê do Pokémon">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
        <div className="skeleton-block" style={{ width: 170, height: 38, borderRadius: 999 }} />
        <div className="skeleton-block" style={{ width: 220, height: 38, borderRadius: 999 }} />
      </div>

      <div className="dossier-hero">
        <div className="skeleton-block" style={{ height: 310, borderRadius: 16 }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div className="skeleton-block" style={{ width: 90, height: 26, borderRadius: 999 }} />
          <div className="skeleton-block" style={{ width: '58%', height: 48 }} />
          <div className="skeleton-block" style={{ width: '36%', height: 22 }} />
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <div className="skeleton-block" style={{ width: 92, height: 30, borderRadius: 999 }} />
            <div className="skeleton-block" style={{ width: 92, height: 30, borderRadius: 999 }} />
          </div>
          <div className="skeleton-block" style={{ width: '100%', height: 64 }} />
          <div className="skeleton-block" style={{ width: 240, height: 42, borderRadius: 999 }} />
        </div>
      </div>

      <div className="skeleton-block" style={{ height: 50, borderRadius: 12 }} />
      <div className="skeleton-block" style={{ height: 260, borderRadius: 16 }} />
    </div>
  );
}

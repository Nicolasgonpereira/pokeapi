'use client';

import Link from 'next/link';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div style={{ padding: '4rem 0' }}>
      <div className="state-panel" role="alert">
        <h1>Algo deu errado ao carregar os dados</h1>
        <p>
          Ocorreu uma falha inesperada ao comunicar com a PokéAPI. Você pode tentar
          recarregar esta página ou retornar ao catálogo principal.
        </p>
        {error?.message && (
          <p className="mono" style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
            {error.message}
          </p>
        )}
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button type="button" className="primary-btn" onClick={() => reset()}>
            Tentar novamente
          </button>
          <Link href="/" className="secondary-btn">
            Ir para o início
          </Link>
        </div>
      </div>
    </div>
  );
}

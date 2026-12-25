import Link from 'next/link';

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="footer-credit">
          <span>Powered by</span>
          <strong>Nicolas Gonçalves Pereira</strong>
          <span aria-hidden="true">·</span>
          <span>
            Dados oficiais via{' '}
            <a
              href="https://pokeapi.co/"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-link"
            >
              PokéAPI v2
            </a>
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link href="/" className="footer-link">
            Catálogo
          </Link>
          <span style={{ color: 'var(--ink-muted)', fontSize: '0.8rem' }}>
            SSR híbrido · Zero bloat de cache
          </span>
        </div>
      </div>
    </footer>
  );
}

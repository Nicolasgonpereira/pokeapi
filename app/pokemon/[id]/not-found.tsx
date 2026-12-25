import Link from 'next/link';

export default function PokemonNotFound() {
  return (
    <div style={{ padding: '4rem 0' }}>
      <div className="state-panel">
        <h1>Pokémon não encontrado</h1>
        <p>
          Não localizamos nenhum registro com esse nome ou número na PokéAPI v2.
          Verifique a grafia ou volte ao catálogo para pesquisar entre todas as espécies.
        </p>
        <Link href="/" className="primary-btn">
          Voltar ao catálogo
        </Link>
      </div>
    </div>
  );
}

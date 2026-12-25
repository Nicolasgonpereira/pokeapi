import { Suspense } from 'react';
import CatalogExplorer from './components/CatalogExplorer';
import { getInitialCatalogPage } from './lib/pokeapi.server';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 24;

interface HomePageProps {
  searchParams: Promise<{
    page?: string;
    q?: string;
    type?: string;
    gen?: string;
    sort?: string;
    shiny?: string;
  }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const parsedPage = Number(params.page);
  const initialPage =
    Number.isInteger(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

  const hasFiltersOrCustomSort =
    Boolean(params.q?.trim()) ||
    Boolean(params.type?.trim()) ||
    Boolean(params.gen?.trim()) ||
    (Boolean(params.sort) && params.sort !== 'id-asc');

  const offset = hasFiltersOrCustomSort ? 0 : (initialPage - 1) * PAGE_SIZE;
  const { items, totalCount } = await getInitialCatalogPage(PAGE_SIZE, offset);

  return (
    <Suspense fallback={null}>
      <CatalogExplorer
        initialPokemon={items}
        totalCount={totalCount}
        initialPage={initialPage}
      />
    </Suspense>
  );
}

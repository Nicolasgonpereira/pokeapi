import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PokemonDossierClient from '../../components/PokemonDossierClient';
import { getPokemonDossier } from '../../lib/pokeapi.server';
import { formatDexId, formatSlug } from '../../lib/pokemon-meta';

export const dynamic = 'force-dynamic';

const ALLOWED_RETURN_KEYS = ['q', 'type', 'gen', 'sort', 'shiny', 'page'];

function buildSafeBackHref(rawFrom?: string): string {
  if (!rawFrom) return '/';
  try {
    const incoming = new URLSearchParams(rawFrom);
    const clean = new URLSearchParams();
    for (const key of ALLOWED_RETURN_KEYS) {
      const val = incoming.get(key);
      if (val && val.trim()) {
        clean.set(key, val.trim());
      }
    }
    const qs = clean.toString();
    return qs ? `/?${qs}` : '/';
  } catch {
    return '/';
  }
}

interface PokemonPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string }>;
}

export async function generateMetadata({
  params,
}: PokemonPageProps): Promise<Metadata> {
  const { id } = await params;
  const dossier = await getPokemonDossier(id);
  if (!dossier) {
    return {
      title: `Pokémon não encontrado (${formatSlug(id)})`,
    };
  }

  return {
    title: `${dossier.displayName} ${formatDexId(dossier.species.id)}`,
    description: `${dossier.displayName} (${dossier.species.genus}): atributos base (BST ${dossier.bst}), efetividade de tipos, evoluções, golpes e encontros selvagens.`,
    openGraph: {
      title: `${dossier.displayName} ${formatDexId(dossier.species.id)} · Pokédex Atlas`,
      description: `Dossiê completo de ${dossier.displayName} na Pokédex Atlas.`,
      images: [dossier.artwork],
    },
  };
}

export default async function PokemonDetailPage({
  params,
  searchParams,
}: PokemonPageProps) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const dossier = await getPokemonDossier(id);

  if (!dossier) {
    notFound();
  }

  const backHref = buildSafeBackHref(query.from);

  return <PokemonDossierClient dossier={dossier} backHref={backHref} />;
}

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { BrancheSeite } from '@/components/branchen/branche-seite';
import { branchePfad, branchen, brancheVon } from '@/lib/branchen';

/*
 * Branchenseite (M4): Inhalt aus `content/branchen.json`, geprüft in `src/lib/branchen.ts`. Nur die dort geführten
 * Branchen haben eine Seite; jede andere Adresse ergibt 404.
 */

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return branchen().map((branche) => ({ slug: branche.slug }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug } = await props.params;
  const branche = brancheVon(slug);
  if (!branche) return {};
  return {
    title: branche.meta.title,
    description: branche.meta.description,
    alternates: { canonical: branchePfad(branche.slug) },
  };
}

export default async function BranchenSeite(props: Props) {
  const { slug } = await props.params;
  const branche = brancheVon(slug);
  if (!branche) notFound();
  return <BrancheSeite branche={branche} />;
}

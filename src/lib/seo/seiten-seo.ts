import { getPageContent } from '@/lib/data';
import type { SeoFields } from '@/lib/types';

/**
 * SEO-Angaben des Seitentexts zu einer festen Seite, gesucht über ihre Adresse („/a/b“ → Seitentext „a/b“).
 * Für Seiten, deren Metadaten aus einer gemeinsamen Vorlage kommen (Fahrzeugklassen), damit auch sie
 * Canonical und „Nicht in Suchmaschinen aufnehmen“ aus dem Admin über `seoAdresse` beachten (FA-SEO-01D).
 */
export async function seoDerSeite(pfad: string | null | undefined): Promise<SeoFields | undefined> {
  if (!pfad) return undefined;
  return (await getPageContent(pfad.replace(/^\/+/, '')))?.seo;
}

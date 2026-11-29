import type { Metadata } from 'next';

import { getBildstellen, getPageContent } from '@/lib/data';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { ObjektSeite } from '@/components/zutritt/objekt-seite';
import { objektVon } from '@/components/zutritt/objekte';

/*
 * Objektseite „Behörden und Verwaltung“ der elektronischen Zutrittslösungen (Paket B28-OBJEKT-02). Inhalt in
 * `src/components/zutritt/objekte.ts`, Herstellerangaben mit Quelle in `systeme.ts`. Überschrift, Kurztext, Fragen
 * und Suchtexte lassen sich im Admin pflegen (Seiten, Route); ohne Eintrag gelten die Werte hier und in den Daten.
 */

const ROUTE = 'elektronische-zutrittsloesungen/behoerden-und-verwaltung';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageContent(ROUTE);
  return {
    title: page?.seo.title ?? 'Zutritt für Behörden und Verwaltung',
    description:
      page?.seo.description
      ?? 'Elektronischer Zutritt für Behörden und Verwaltung: Rechte nach Abteilung und Rolle, öffentliche Bereiche und '
        + 'Technikräume getrennt. Kostenlos anfragen.',
    ...seoAdresse(page?.seo, { canonical: `/${ROUTE}` }),
  };
}

export default async function BehoerdenUndVerwaltungSeite() {
  const [page, fotos] = await Promise.all([getPageContent(ROUTE), getBildstellen()]);
  return <ObjektSeite objekt={objektVon('behoerden-und-verwaltung')} page={page} fotos={fotos} />;
}

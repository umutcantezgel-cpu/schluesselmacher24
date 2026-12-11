import type { Metadata } from 'next';

import { getBildstellen, getPageContent } from '@/lib/data';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { ObjektSeite } from '@/components/zutritt/objekt-seite';
import { objektVon } from '@/components/zutritt/objekte';

/*
 * Objektseite „Hotels“ der elektronischen Zutrittslösungen (Paket B28-OBJEKT-02). Inhalt in
 * `src/components/zutritt/objekte.ts`, Herstellerangaben mit Quelle in `systeme.ts`. Überschrift, Kurztext, Fragen
 * und Suchtexte lassen sich im Admin pflegen (Seiten, Route); ohne Eintrag gelten die Werte hier und in den Daten.
 */

const ROUTE = 'elektronische-zutrittsloesungen/hotels';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageContent(ROUTE);
  return {
    title: page?.seo.title ?? 'Zutrittslösungen für Hotels',
    description:
      page?.seo.description
      ?? 'Elektronischer Zutritt für Hotels: Gästekarten für Zimmer und Sonderbereiche, eigene Rechte für Personal und '
        + 'Lieferanten. Mit BKS | hotel kostenlos anfragen.',
    ...seoAdresse(page?.seo, { canonical: `/${ROUTE}` }),
  };
}

export default async function HotelsSeite() {
  const [page, fotos] = await Promise.all([getPageContent(ROUTE), getBildstellen()]);
  return <ObjektSeite objekt={objektVon('hotels')} page={page} fotos={fotos} />;
}

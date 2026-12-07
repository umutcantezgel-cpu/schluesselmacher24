import { baueIndex } from '@/lib/suche';
import { oeffentlicheEintraege } from '@/lib/beispiele';
import { getCodeLines, getCollection, getGuides, getKategorien, getRubriken } from '@/lib/data';

/**
 * Suchindex für die Vorschläge der Seitensuche (A-110, Paket P8). Der Browser lädt ihn einmal je Seite; gesucht
 * wird dort, der Suchbegriff geht nie hinaus. Nur die Felder eines Vorschlags stehen im Index, keine internen Daten.
 * Ohne Beispiel-Einträge, genau wie die Ergebnisseite `/suche`. Statisch erzeugt; nach Änderungen im Backend
 * erneuert ihn revalidatePath('/', 'layout') im Hook src/payload/hooks/revalidate.ts.
 */
export const dynamic = 'force-static';

export async function GET() {
  const [rubriken, kategorien, codeLines, guides, artikel] = await Promise.all([
    getRubriken(),
    getKategorien(),
    getCodeLines(),
    getGuides(),
    getCollection('standardArticles'),
  ]);
  const index = baueIndex({
    rubriken,
    kategorien,
    codeLines: oeffentlicheEintraege(codeLines),
    guides,
    artikel: oeffentlicheEintraege(artikel),
  });
  return Response.json(index, { headers: { 'X-Robots-Tag': 'noindex' } });
}

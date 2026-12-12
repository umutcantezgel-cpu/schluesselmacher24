import { baueIndex } from '@/lib/suche';
import { oeffentlicheEintraege } from '@/lib/beispiele';
import { getCodeLines, getCollection, getGuides, getKategorien, getRubriken, getSettings, getVehicleMakes } from '@/lib/data';
import { kundenserviceSuchEintraege } from '@/lib/kundenservice/suche';
import { portalSuchEintraege } from '@/lib/portal/suche';
import { onlineZahlarten } from '@/lib/rechtliches/zahlarten';

/**
 * Suchindex für die Vorschläge der Seitensuche (A-110, Paket P8). Der Browser lädt ihn einmal je Seite; gesucht
 * wird dort, der Suchbegriff geht nie hinaus. Nur die Felder eines Vorschlags stehen im Index, keine internen Daten.
 * Ohne Beispiel-Einträge, genau wie die Ergebnisseite `/suche`. Mit den gepflegten Automarken und -modellen (FZ-28),
 * dem Informationsportal und dem Kundenservice (M1-T04);
 * der Fahrzeugkatalog selbst steht nicht im Index, das Feld lädt ihn erst beim Tippen nach. Statisch erzeugt; nach
 * Änderungen im Backend erneuert ihn revalidatePath('/', 'layout') im Hook src/payload/hooks/revalidate.ts.
 */
export const dynamic = 'force-static';

export async function GET() {
  const [rubriken, kategorien, codeLines, guides, artikel, makes, settings] = await Promise.all([
    getRubriken(),
    getKategorien(),
    getCodeLines(),
    getGuides(),
    getCollection('standardArticles'),
    getVehicleMakes(),
    getSettings(),
  ]);
  const index = baueIndex({
    rubriken,
    kategorien,
    codeLines: oeffentlicheEintraege(codeLines),
    guides,
    artikel: oeffentlicheEintraege(artikel),
    makes,
    zusatz: [...portalSuchEintraege(), ...kundenserviceSuchEintraege(settings, { zahlarten: onlineZahlarten() })],
  });
  return Response.json(index, { headers: { 'X-Robots-Tag': 'noindex' } });
}

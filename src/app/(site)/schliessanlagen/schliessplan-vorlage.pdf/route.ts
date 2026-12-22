import { erzeugePdf } from '@/lib/pdf/erzeuge-pdf';
import { SCHLIESSPLAN_VORLAGE_DATEINAME, schliessplanVorlageBlatt } from '@/lib/pdf/schliessplan-vorlage';

/*
 * Leerer Schließplan zum Ausfüllen (REQ-37). Beim Build einmal erzeugt, ohne Eingaben der Besucher. Nicht in
 * Suchmaschinen: Die Seite „Schließanlagen“ ist die Fassung zum Finden (R1).
 */
export const dynamic = 'force-static';

export async function GET() {
  const daten = await erzeugePdf(schliessplanVorlageBlatt());
  return new Response(new Uint8Array(daten), {
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': `inline; filename="${SCHLIESSPLAN_VORLAGE_DATEINAME}"`,
      'x-robots-tag': 'noindex',
    },
  });
}

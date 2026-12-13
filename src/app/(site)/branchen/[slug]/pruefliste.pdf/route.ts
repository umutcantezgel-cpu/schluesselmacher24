import { branchen, brancheVon } from '@/lib/branchen';
import { erzeugePdf } from '@/lib/pdf/erzeuge-pdf';
import { prueflisteBlatt, prueflisteDateiname } from '@/lib/pdf/pruefliste';

/*
 * Prüfliste einer Branche als PDF (M4). Beim Build erzeugt, je Branche eine Datei; ohne Eingaben der Besucher.
 * Nicht in Suchmaschinen: Die Seite der Branche ist die Fassung zum Finden (R1, eine Fassung).
 */

export const dynamicParams = false;

export function generateStaticParams() {
  return branchen().map((branche) => ({ slug: branche.slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const branche = brancheVon((await params).slug);
  if (!branche) return new Response('Nicht gefunden.', { status: 404 });
  const daten = await erzeugePdf(prueflisteBlatt(branche));
  return new Response(new Uint8Array(daten), {
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': `inline; filename="${prueflisteDateiname(branche)}"`,
      'x-robots-tag': 'noindex',
    },
  });
}

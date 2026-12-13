import { getTutorial, getTutorials } from '@/lib/data';
import { anleitungBlatt, anleitungDateiname } from '@/lib/pdf/anleitung';
import { erzeugePdf } from '@/lib/pdf/erzeuge-pdf';

/*
 * Anleitung als PDF (M6, Z-10). Beim Build erzeugt, je veröffentlichter Anleitung eine Datei; ohne Eingaben der
 * Besucher. Nicht in Suchmaschinen: Die Seite der Anleitung ist die Fassung zum Finden (R1, eine Fassung).
 */

export const dynamicParams = false;

export async function generateStaticParams() {
  const tutorials = await getTutorials();
  return tutorials.map((tutorial) => ({ slug: tutorial.slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const tutorial = await getTutorial((await params).slug);
  if (!tutorial) return new Response('Nicht gefunden.', { status: 404 });
  const daten = await erzeugePdf(anleitungBlatt(tutorial));
  return new Response(new Uint8Array(daten), {
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': `inline; filename="${anleitungDateiname(tutorial)}"`,
      'x-robots-tag': 'noindex',
    },
  });
}

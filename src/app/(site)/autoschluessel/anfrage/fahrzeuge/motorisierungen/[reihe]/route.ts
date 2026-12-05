import { variantenDerReihe } from '@/lib/server/fahrzeugvarianten';

/**
 * Motorisierungen einer Pkw-Reihe für die Fahrzeugauswahl (FA-FAHRZEUGDB, A-089), als JSON nachgeladen, sobald
 * ein Modell gewählt ist. Statisch: beim ersten Abruf je Reihe erzeugt und danach zwischengespeichert.
 * Eine Reihe ohne Motorisierungen antwortet mit leerer Liste, damit die Auswahl auf die freie Angabe wechselt.
 */
export const dynamic = 'force-static';

export function generateStaticParams(): Array<{ reihe: string }> {
  return [];
}

export async function GET(_request: Request, { params }: { params: Promise<{ reihe: string }> }) {
  const { reihe } = await params;
  const daten = await variantenDerReihe(reihe);
  return Response.json(daten ?? { n: [], v: [] }, { headers: { 'X-Robots-Tag': 'noindex' } });
}

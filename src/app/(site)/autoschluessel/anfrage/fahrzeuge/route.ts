import { katalogIndex } from '@/components/autoschluessel/fahrzeug-ziel';
import { getFahrzeugkatalog } from '@/lib/data';
import { variantenDerReihe } from '@/lib/server/fahrzeugvarianten';

/**
 * Pkw-Katalog für die Fahrzeugsuche im Autoschlüssel-Assistenten (A-047), als JSON nachgeladen statt im
 * ersten Seitenaufruf. Statisch erzeugt; nach Änderungen im Backend erneuert ihn revalidatePath.
 * Die Handelsnamen aus KBA FZ 2.2 gehen als weitere Suchwörter mit („Golf Variant“, „Octavia Combi“; A-119),
 * nur die Wörter, die nicht schon im Namen stehen, damit der Index schlank bleibt.
 */
export const dynamic = 'force-static';

export async function GET() {
  const katalog = await getFahrzeugkatalog();
  const handelsnamen = new Map<string, readonly string[]>();
  await Promise.all(
    katalog
      .filter((r) => r.sichtbar && (r.klasse ?? 'pkw') === 'pkw')
      .map(async (r) => {
        const varianten = await variantenDerReihe(r.id);
        if (varianten?.n?.length) handelsnamen.set(r.id, varianten.n);
      }),
  );
  const index = katalogIndex(katalog, 'pkw', handelsnamen);
  return Response.json(index, { headers: { 'X-Robots-Tag': 'noindex' } });
}

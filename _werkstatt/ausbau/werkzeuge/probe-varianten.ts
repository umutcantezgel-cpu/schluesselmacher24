/*
 * Probe B28-SHOP-01 (nur lokal, nur über sicher.sh --pg): legt einen klar erfundenen Prüfartikel mit
 * Varianten an oder entfernt ihn wieder. Nie gegen eine echte Datenbank (die Datenweiche bricht sonst ab).
 *
 *   sicher.sh --pg -- npx payload run _werkstatt/ausbau/werkzeuge/probe-varianten.ts          anlegen
 *   sicher.sh --pg -- env PROBE_ENTFERNEN=1 npx payload run _werkstatt/ausbau/werkzeuge/probe-varianten.ts
 */
import config from '@payload-config';
import { getPayload } from 'payload';

const SLUG = 'pruefartikel-testgarnitur';
const payload = await getPayload({ config });
const context = { disableRevalidate: true };

const vorhanden = await payload.find({ collection: 'produkte', where: { slug: { equals: SLUG } }, limit: 1, overrideAccess: true, draft: true });
for (const doc of vorhanden.docs) await payload.delete({ collection: 'produkte', id: doc.id, overrideAccess: true, context });

if (process.env.PROBE_ENTFERNEN === '1') {
  console.log('PROBE: Prüfartikel entfernt');
  process.exit(0);
}

const kategorie = await payload.find({ collection: 'kategorien', where: { slug: { equals: 'tuergarnituren' } }, limit: 1, overrideAccess: true });
const doc = await payload.create({
  collection: 'produkte',
  overrideAccess: true,
  context,
  data: {
    typ: 'standard',
    slug: SLUG,
    name: 'PRÜFARTIKEL Testgarnitur (erfunden)',
    beschreibung: 'Erfundener Artikel nur für die lokale Probe. Nicht veröffentlichen.',
    preis: 10,
    maxMenge: 10,
    versandklasse: 'zubehoer',
    ...(kategorie.docs[0] ? { kategorie: kategorie.docs[0].id } : {}),
    variantenMerkmale: [
      { name: 'Ausführung', werte: ['DIN links', 'DIN rechts'] },
      { name: 'Dornmaß', werte: ['55 mm', '65 mm'] },
    ],
    varianten: [
      { wert1: 'DIN links', wert2: '55 mm', preis: 49.9, verfuegbarkeit: 'lieferbar', artikelnummer: 'PROBE-1' },
      { wert1: 'DIN rechts', wert2: '55 mm', preis: 54.9, verfuegbarkeit: 'lieferbar', artikelnummer: 'PROBE-2' },
      { wert1: 'DIN links', wert2: '65 mm', preis: 59.9, verfuegbarkeit: 'lieferbar', artikelnummer: 'PROBE-3' },
      { wert1: 'DIN rechts', wert2: '65 mm', preis: null, verfuegbarkeit: 'auf-anfrage' },
    ],
    _status: 'published',
  } as never,
});
console.log(`PROBE: Prüfartikel angelegt, id ${doc.id}, Kategorie ${kategorie.docs[0]?.id ?? 'keine'}`);
process.exit(0);

import { getPayload, type Payload } from 'payload';
import { beforeAll, describe, expect, it } from 'vitest';

import config from '@payload-config';

import { inhalteUebernehmen } from './seed';
import { FRUEHERE_BESCHREIBUNGEN } from './versand-abgleich';

/* Gegen die Testdatenbank: Die Versandarten der Einstellungen folgen dem neuen Text nur, wo noch die frühere
 * Startfassung steht (E-12). */

let payload: Payload;
const context = { disableRevalidate: true };

beforeAll(async () => {
  payload = await getPayload({ config });
});

const lesen = () => payload.findGlobal({ slug: 'einstellungen', depth: 0 });
const ohneStand = ({ updatedAt, ...rest }: Awaited<ReturnType<typeof lesen>>) => (void updatedAt, rest);

describe('Seed: Beschreibungen der Versandarten (E-12)', () => {
  it('zieht die frühere Startfassung nach, nur die Beschreibung, und schreibt kein zweites Mal', async () => {
    const start = ohneStand(await lesen());
    expect(start.versand?.map((v) => v.beschreibung).join(' ')).toContain('mit DHL');
    // Stand der Produktion: alte Beschreibungen, dazu ein vom Team geänderter Preis.
    const alt = start.versand!.map((v) => ({ ...v, preis: v.preis + 50, beschreibung: FRUEHERE_BESCHREIBUNGEN[v.kennung] ?? v.beschreibung }));
    await payload.updateGlobal({ slug: 'einstellungen', data: { versand: alt }, context });

    await inhalteUebernehmen(payload, { startwerte: [] });
    const erster = await lesen();
    expect(ohneStand(erster)).toEqual({ ...start, versand: start.versand!.map((v) => ({ ...v, preis: v.preis + 50 })) });

    await inhalteUebernehmen(payload, { startwerte: [] });
    expect((await lesen()).updatedAt).toBe(erster.updatedAt);
    await payload.updateGlobal({ slug: 'einstellungen', data: { versand: start.versand }, context });
  });

  it('lässt einen vom Team gepflegten Text stehen', async () => {
    const start = ohneStand(await lesen());
    const eigene = start.versand!.map((v) => (v.kennung === 'brief-verfolgt' ? { ...v, beschreibung: 'Unser eigener Text.' } : v));
    await payload.updateGlobal({ slug: 'einstellungen', data: { versand: eigene }, context });
    await inhalteUebernehmen(payload, { startwerte: [] });
    expect((await lesen()).versand).toEqual(eigene);
    await payload.updateGlobal({ slug: 'einstellungen', data: { versand: start.versand }, context });
  });
});

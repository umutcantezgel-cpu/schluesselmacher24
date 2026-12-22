import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { defaults } from '@/lib/data/defaults';
import type { Settings } from '@/lib/types';

import { FRUEHERE_BESCHREIBUNGEN, versandAbgleich } from './versand-abgleich';

const lies = (datei: string) => JSON.parse(readFileSync(path.resolve(process.cwd(), datei), 'utf8')) as Settings;
const zeilen = (settings: Settings) =>
  settings.shipping.map((s, i) => ({ id: `z${i}`, kennung: s.id, label: s.label, beschreibung: s.description, preis: s.priceCents }));

const ALT = zeilen(lies('content/startwerte/2026-10-25/settings.json'));
const NEU = zeilen(lies('content/settings.json'));

describe('Versandarten: Startwert-Abgleich (E-12)', () => {
  it('kennt genau die Startfassung vom Livegang', () => {
    for (const [kennung, text] of Object.entries(FRUEHERE_BESCHREIBUNGEN)) {
      expect(ALT.find((z) => z.kennung === kennung)?.beschreibung).toBe(text);
    }
  });

  it('zieht die alte Startfassung nach und lässt alles Übrige stehen', () => {
    const gepflegt = ALT.map((z) => ({ ...z, preis: z.preis + 100 }));
    const ergebnis = versandAbgleich(gepflegt, NEU);
    expect(ergebnis?.map((z) => z.beschreibung)).toEqual([
      'Versand mit DHL und Sendungsverfolgung. Geeignet für einzelne Schlüssel.',
      'Versicherter Paketversand mit DHL und Sendungsverfolgung.',
      'Sie holen Ihre Bestellung nach Benachrichtigung selbst ab.',
    ]);
    expect(ergebnis?.map(({ id, preis }) => ({ id, preis }))).toEqual(gepflegt.map(({ id, preis }) => ({ id, preis })));
  });

  it('lässt vom Team geänderte Texte und unbekannte Versandarten stehen', () => {
    const eigene = [
      { ...ALT[0], beschreibung: 'Unser eigener Text.' },
      { ...ALT[1], kennung: 'spedition' },
    ];
    expect(versandAbgleich(eigene, NEU)).toBeNull();
    // Nur die unberührte Zeile folgt.
    expect(versandAbgleich([eigene[0], ALT[1]], NEU)).toEqual([eigene[0], { ...ALT[1], beschreibung: NEU[1].beschreibung }]);
  });

  it('schreibt kein zweites Mal', () => {
    expect(versandAbgleich(versandAbgleich(ALT, NEU)!, NEU)).toBeNull();
    expect(versandAbgleich([], NEU)).toBeNull();
  });

  it('content und Rückfallwerte nennen dieselben Beschreibungen', () => {
    expect(defaults.settings().shipping.map((s) => s.description)).toEqual(NEU.map((z) => z.beschreibung));
  });
});

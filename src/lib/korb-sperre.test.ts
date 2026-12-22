import { describe, expect, it } from 'vitest';

import { defaults } from './data/defaults';
import { korbSperre, zusammenstellungProblem, type KorbStammdaten } from './korb-sperre';
import type { CartItem, CodeLine, StandardArticle } from './types';

/* Eine Prüfung für Warenkorb und Kasse: was sich so nicht bestellen lässt. Erfundene Testdaten (G4). */

const linie = { ...defaults.codeLines().find((l) => l.photoUpload === 'optional')!, active: true, example: false, availability: 'lieferbar' } as CodeLine;
const artikel = { ...defaults.standardArticles()[0], id: 'test-artikel', example: false, availability: 'lieferbar', varianten: undefined, zusatzschluessel: undefined } as StandardArticle;
const daten: KorbStammdaten = {
  codeLines: [linie],
  standardArticles: [artikel],
  catalog: defaults.cylinderCatalog(),
  pz88: defaults.bksPz88(),
  magtec: defaults.abusMagtec(),
};

const schluessel = (teil: Partial<Extract<CartItem, { kind: 'code-schluessel' }>> = {}): CartItem => ({
  kind: 'code-schluessel', uid: 'k', codeLineId: linie.id, code: linie.codeExample, qty: 1, unitPriceCents: 1, photoRefs: [], ...teil,
});
const standard = (teil: Partial<Extract<CartItem, { kind: 'standard' }>> = {}): CartItem => ({
  kind: 'standard', uid: 's', productId: artikel.id, label: artikel.name, shippingClass: artikel.shippingClass, qty: 1, unitPriceCents: 1, ...teil,
});
const zylinder = (measureAMm: number): Extract<CartItem, { kind: 'zylinder-schliessung' }> => ({
  kind: 'zylinder-schliessung', uid: 'z', qty: 1, unitPriceCents: 1,
  draft: { items: [{ uid: 'z-1', form: 'doppelzylinder', measureAMm, measureBMm: 30, functionId: 'not-gefahr', qty: 1 }], keyCount: 3, extraIds: [], expandable: false },
});
const system = (kind: 'bks-pz88' | 'abus-magtec', ausfuehrung: string) =>
  ({ kind, uid: 'y', qty: 1, unitPriceCents: 1, bestellung: { weg: 'einzel', zylinder: [{ uid: 'z', ausfuehrung, aussenMm: 31, innenMm: 31, menge: 1, schluessel: 3 }] } }) as Extract<CartItem, { kind: 'bks-pz88' }>;

describe('korbSperre', () => {
  it('lässt bestellbare Positionen durch', () => {
    for (const item of [schluessel({ sicherungskarte: 'unklar' }), schluessel({ sicherungskarte: 'nein' }), standard(), zylinder(30), system('bks-pz88', 'doppel-gf-beidseitig')]) {
      expect(korbSperre(item, daten), item.kind).toBeNull();
    }
  });

  it('trennt die fehlende Kartenantwort vom Schlüssel, den es nicht mehr gibt (E-06)', () => {
    const alt = schluessel({ note: 'Sicherungskarte: keine' });
    expect(korbSperre(alt, daten)).toBe('kartenantwort');
    expect(korbSperre(schluessel(), daten)).toBe('kartenantwort');
    expect(korbSperre(schluessel(), { ...daten, codeLines: [{ ...linie, photoUpload: 'nein' }] })).toBeNull();
    expect(korbSperre(alt, { ...daten, codeLines: [] })).toBe('nicht-bestellbar');
    expect(korbSperre(alt, { ...daten, codeLines: [{ ...linie, active: false }] })).toBe('nicht-bestellbar');
    expect(korbSperre(alt, { ...daten, codeLines: [{ ...linie, availability: 'auf-anfrage' }] })).toBe('nicht-bestellbar');
  });

  it('sperrt fehlende Artikel, Beispielartikel und unbekannte Varianten', () => {
    expect(korbSperre(standard({ productId: 'weg' }), daten)).toBe('nicht-bestellbar');
    expect(korbSperre(standard(), { ...daten, standardArticles: [{ ...artikel, example: true }] })).toBe('nicht-bestellbar');
    expect(korbSperre(standard({ variantId: 'gibt-es-nicht' }), daten)).toBe('nicht-bestellbar');
  });

  it('sperrt Zusammenstellungen nach den Regeln der Kasse, mit Grund', () => {
    expect(korbSperre(zylinder(27), daten)).toBe('nicht-bestellbar');
    expect(zusammenstellungProblem(zylinder(27), daten)).toContain('27');
    expect(korbSperre(system('bks-pz88', 'doppel-standard'), daten)).toBe('nicht-bestellbar');
    expect(zusammenstellungProblem(system('abus-magtec', 'doppel') as never, { ...daten, magtec: undefined })).toBe('Die Angaben zu diesem System sind gerade nicht verfügbar.');
  });
});

import { describe, expect, it } from 'vitest';

import roh from '../../../content/festartikel.json';
import { BKS_PZ88_ARTIKEL_ID, FESTARTIKEL } from '@/lib/festartikel';

import { PANIKSCHLOSS_SLUG } from './panikfunktionen';

/*
 * Besprechung vom 21.12.2026 (REQ-48, 51, 52, 53): Direktkauf nur mit bestätigtem Preis, alles andere über die Anfrage
 * mit dem Artikel; richtige Marken; ein Panikschloss statt vier Serien; keine Fluchttür-Elektrik für den Elektriker.
 */
describe('Sortiment nach der Besprechung vom 21.12.2026', () => {
  /** Festartikel mit Preis und die Quelle, die ihn bestätigt; ein neuer Preis braucht hier einen Eintrag (G9). */
  const BESTAETIGTE_PREISE: Record<string, string> = {
    [BKS_PZ88_ARTIKEL_ID]: 'Preisliste der Inhaberin, Stand 11.12.2026',
  };

  it('zeigt nur bestätigte Preise: jeder andere Festartikel ist auf Anfrage und nennt nirgends einen Betrag', () => {
    const mitPreis = FESTARTIKEL.filter((a) => a.availability !== 'auf-anfrage').map((a) => a.id);
    expect(mitPreis).toEqual(Object.keys(BESTAETIGTE_PREISE));
    for (const quelle of Object.values(BESTAETIGTE_PREISE)) expect(roh._quelle).toContain(quelle);
    for (const a of FESTARTIKEL.filter((x) => !(x.id in BESTAETIGTE_PREISE))) {
      expect(a.priceCents, a.id).toBe(0);
      expect(a.varianten ?? [], a.id).toEqual([]);
      expect(a.zusatzschluessel, a.id).toBeUndefined();
      expect(a.deliveryTime, a.id).toBe('');
      expect(JSON.stringify(a), a.id).not.toMatch(/\d\s?(€|Euro\b)/i);
    }
  });

  it('führt Türöffner, Schlösser, Zylinder, Beschläge, Schlüsseltresore und Panikschloss auf Anfrage', () => {
    const rubriken = ['schliesszylinder', 'einsteckschloesser', 'zusatzschloesser', 'panikschloesser', 'sicherheitsbeschlaege', 'schluesseltresore'];
    for (const rubrik of rubriken) {
      expect(FESTARTIKEL.some((a) => a.categoryId === rubrik && a.availability === 'auf-anfrage'), rubrik).toBe(true);
    }
    expect(FESTARTIKEL.find((a) => a.id === 'elektrischer-tueroeffner')?.availability).toBe('auf-anfrage');
  });

  it('ordnet HomeTec Pro CFA3100 ABUS und secuENTRY BURG-WÄCHTER zu, nie umgekehrt (REQ-51)', () => {
    const marke = (id: string) => {
      const a = FESTARTIKEL.find((x) => x.id === id);
      return [a?.manufacturer, a?.manufacturerId, a?.categoryId, a?.availability];
    };
    expect(marke('abus-hometec-pro-cfa3100')).toEqual(['ABUS', 'abus', 'elektronische-zutrittsloesungen', 'auf-anfrage']);
    expect(marke('burg-waechter-secuentry-home-5000-cyl')).toEqual([
      'BURG-WÄCHTER',
      'burg-waechter',
      'elektronische-zutrittsloesungen',
      'auf-anfrage',
    ]);
    for (const a of FESTARTIKEL) {
      const text = JSON.stringify(a);
      if (/hometec|cfa\s?3100/i.test(text)) expect(a.manufacturerId, a.id).toBe('abus');
      if (/secuentry/i.test(text)) expect(a.manufacturerId, a.id).toBe('burg-waechter');
    }
  });

  it('führt ein Panikschloss auf Anfrage statt der Serien 18, 19, 21 und 23 (REQ-52)', () => {
    const panik = FESTARTIKEL.filter((a) => a.properties.some((p) => p.name === 'Produktart' && p.value === 'Panikschloss'));
    expect(panik.map((a) => a.slug)).toEqual([PANIKSCHLOSS_SLUG]);
    expect(panik[0].name).toBe('Panikschloss auf Anfrage');
    expect(JSON.stringify(FESTARTIKEL)).not.toMatch(/panikschloss[ -]serie/i);
  });

  it('führt keine Fluchttür-Elektrik mehr, behält aber Türschließer, Zutritt und Türöffner (REQ-53)', () => {
    const slugs = new Set(FESTARTIKEL.map((a) => a.slug));
    for (const slug of ['notausgangsverschluss', 'elektrisch-gesteuerte-fluchttueranlage', 'panik-und-alarmtaster']) {
      expect(slugs.has(slug), slug).toBe(false);
    }
    expect(JSON.stringify(FESTARTIKEL)).not.toMatch(/notausgangsverschluss|fluchttüranlage|13637/i);
    const bleibt = [
      'obenliegender-tuerschliesser',
      'bodentuerschliesser',
      'feststellanlage',
      'elektronischer-tuerbeschlag',
      'wandleser',
      'motorschloss',
      'elektrischer-tueroeffner',
      'transponder-und-karten',
      'paniktuerverschluss-mit-stange',
    ];
    for (const slug of bleibt) expect(slugs.has(slug), slug).toBe(true);
  });
});

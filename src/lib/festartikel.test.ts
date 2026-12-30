import { describe, expect, it } from 'vitest';

import roh from '../../content/festartikel.json';
import { BKS_PZ88_ARTIKEL_ID, EIGENE_ARTIKELSEITEN, FESTARTIKEL, ladeFestartikel, mitFestartikeln } from './festartikel';
import { artikelVerfuegbarkeit } from './varianten';

/*
 * Festartikel (A-124): Daten aus content/festartikel.json, geprüft beim Laden.
 * BKS PZ88 nach der Shopvorgabe vom 10.12.2026 (Aufbau) und der Preisliste vom 11.12.2026 (Preise,
 * Zusatzschlüssel, Lieferzeit; A-129). Seit der Vorgabe vom 30.12.2026 (Seite 19) wieder alle 29 Größen mit
 * 104 Preisen, ohne und mit beidseitiger Gefahrenfunktion, 27 mm nur ohne; das löst REQ-23 vom 21.12.2026 ab.
 */

/** Tabelle „BKS PZ 88“ der Vorgabe vom 30.12.2026 in Cent: Größe, VS ohne GF, VS mit GF, GS ohne GF, GS mit GF. */
const PREISLISTE: readonly [string, number, number | null, number, number | null][] = [
  ['27/27', 1690, null, 2090, null],
  ['27/31', 1890, null, 2290, null],
  ['27/35', 2090, null, 2490, null],
  ['27/40', 2290, null, 2690, null],
  ['27/45', 2490, null, 2890, null],
  ['27/50', 2690, null, 3090, null],
  ['31/31', 2090, 2290, 2490, 2690],
  ['31/35', 2290, 2490, 2690, 2890],
  ['31/40', 2590, 2790, 2990, 3190],
  ['31/45', 2990, 3190, 3390, 3590],
  ['31/50', 3290, 3490, 3690, 3890],
  ['31/55', 3690, 3890, 4090, 4290],
  ['31/60', 3990, 4190, 4390, 4590],
  ['35/35', 2590, 2790, 2990, 3190],
  ['35/40', 2990, 3190, 3390, 3590],
  ['35/45', 3290, 3490, 3690, 3890],
  ['35/50', 3690, 3890, 4090, 4290],
  ['35/55', 3990, 4190, 4390, 4590],
  ['35/60', 4390, 4590, 4790, 4990],
  ['40/40', 3290, 3490, 3690, 3890],
  ['40/45', 3690, 3890, 4090, 4290],
  ['40/50', 3990, 4190, 4390, 4590],
  ['40/55', 4390, 4590, 4790, 4990],
  ['40/60', 4690, 4890, 5090, 5290],
  ['45/45', 3990, 4190, 4390, 4590],
  ['45/50', 4390, 4590, 4790, 4990],
  ['45/55', 4690, 4890, 5090, 5290],
  ['45/60', 5090, 5290, 5490, 5690],
  ['50/50', 4690, 4890, 5090, 5290],
];

const pz88 = () => FESTARTIKEL.find((a) => a.id === BKS_PZ88_ARTIKEL_ID)!;
const kopie = () => JSON.parse(JSON.stringify(roh)) as { artikel: Record<string, unknown>[] };

describe('BKS PZ88 als Festartikel', () => {
  it('hat die drei Auswahlfelder in der Reihenfolge der Vorgabe', () => {
    expect(pz88().merkmale!.map((m) => m.name)).toEqual(['Zylindergröße', 'Schließart', 'Gefahrenfunktion']);
    expect(pz88().merkmale![1].werte).toEqual(['Verschiedenschließend', 'Gleichschließend']);
    expect(pz88().merkmale![2].werte).toEqual(['Ohne Gefahrenfunktion', 'Mit beidseitiger Gefahrenfunktion']);
  });

  it('führt 29 Größen von 27/27 bis 50/50 mit richtiger Gesamtlänge', () => {
    const groessen = pz88().merkmale![0].werte;
    expect(groessen).toHaveLength(29);
    expect(groessen[0]).toBe('27/27 mm (54 mm gesamt)');
    expect(groessen.at(-1)).toBe('50/50 mm (100 mm gesamt)');
    for (const g of groessen) {
      const [, a, i, gesamt] = /^(\d+)\/(\d+) mm \((\d+) mm gesamt\)$/.exec(g)!;
      expect(Number(a) + Number(i)).toBe(Number(gesamt));
      expect(Number(a)).toBeLessThanOrEqual(Number(i));
    }
  });

  it('stimmt in allen 104 Preisen mit der Tabelle der Vorgabe überein, 27 mm ohne Preis mit Gefahrenfunktion', () => {
    const soll = PREISLISTE.flatMap(([mass, vsOhne, vsMit, gsOhne, gsMit]) => {
      const kennung = `pz88-${mass.replace('/', '-')}`;
      return [
        [`${kennung}-vs-ohne`, vsOhne],
        [`${kennung}-vs-ngf`, vsMit],
        [`${kennung}-gs-ohne`, gsOhne],
        [`${kennung}-gs-ngf`, gsMit],
      ].filter(([, preis]) => preis !== null);
    });
    expect(soll).toHaveLength(104);
    expect(Object.fromEntries(pz88().varianten!.map((v) => [v.id, v.priceCents]))).toEqual(Object.fromEntries(soll));
    expect(pz88().varianten).toHaveLength(104);
    expect(pz88().merkmale![0].werte.map((g) => g.split(' ')[0])).toEqual(PREISLISTE.map(([mass]) => mass));
    // „Ab“-Preis des Artikels: die günstigste Ausführung.
    expect(pz88().priceCents).toBe(1690);
  });

  it('berechnet das Beispiel der Vorgabe: 31/31 gleichschließend mit Gefahrenfunktion kostet 26,90 €', () => {
    expect(pz88().varianten!.find((v) => v.id === 'pz88-31-31-gs-ngf')?.priceCents).toBe(2690);
  });

  it('nennt Modellnummer und Kennung je Variante passend zur Ausführung', () => {
    for (const v of pz88().varianten!) {
      const mit = v.werte[2] === 'Mit beidseitiger Gefahrenfunktion';
      expect(v.artikelnummer).toBe(mit ? 'BKS 8812' : 'BKS 8800');
      const [a, i] = v.werte[0].split(' ')[0].split('/');
      const s = v.werte[1] === 'Gleichschließend' ? 'gs' : 'vs';
      expect(v.id).toBe(`pz88-${a}-${i}-${s}-${mit ? 'ngf' : 'ohne'}`);
    }
  });

  it('nennt in der Suchbeschreibung die Zahl der Größen aus den Daten', () => {
    expect(pz88().seo.description).toContain(`in ${pz88().merkmale![0].werte.length} Größen von 27/27 bis 50/50 mm`);
    expect(pz88().seo.description.length).toBeLessThanOrEqual(160);
  });

  it('führt Zusatzschlüssel (3 inklusive, je 7,90 €) und die Lieferzeit der Liste', () => {
    expect(pz88().zusatzschluessel).toEqual({ inklusive: 3, priceCents: 790, max: 10 });
    expect(pz88().scope).toContain('3 passende Schlüssel je Zylinder');
    expect(pz88().deliveryTime).toBe('2 bis 5 Werktage');
  });

  it('ist bestellbar, Versandklasse Zylinder, Hersteller mit Produktsicherheitsangaben', () => {
    const a = pz88();
    expect(artikelVerfuegbarkeit(a)).toBe('lieferbar');
    expect(a.shippingClass).toBe('zylinder');
    expect(a.manufacturer).toBe('BKS');
    expect(a.gpsr?.manufacturerName).toBe('BKS GmbH');
    expect(a.example).toBe(false);
    expect(EIGENE_ARTIKELSEITEN[a.slug as keyof typeof EIGENE_ARTIKELSEITEN]).toBe('/bks-pz-88');
  });
});

describe('Festartikel: Prüfung beim Laden', () => {
  it('alle Festartikel haben eindeutige Kennung und Slug', () => {
    expect(new Set(FESTARTIKEL.map((a) => a.id)).size).toBe(FESTARTIKEL.length);
    expect(new Set(FESTARTIKEL.map((a) => a.slug)).size).toBe(FESTARTIKEL.length);
  });

  it('Artikel „auf Anfrage“ tragen keinen Preis und sind nicht bestellbar', () => {
    for (const a of FESTARTIKEL.filter((x) => x.availability === 'auf-anfrage')) {
      expect(a.priceCents).toBe(0);
      expect(artikelVerfuegbarkeit(a)).toBe('auf-anfrage');
    }
  });

  it('weist doppelte Varianten-Kombinationen ab', () => {
    const d = kopie();
    const v = (d.artikel[0].varianten as Record<string, unknown>[])!;
    v.push({ ...v[0], id: 'pz88-doppelt' });
    expect(() => ladeFestartikel(d)).toThrow();
  });

  it('weist Werte ab, die es im Merkmal nicht gibt', () => {
    const d = kopie();
    const v = (d.artikel[0].varianten as { werte: string[] }[])!;
    v[0].werte = ['99/99 mm (198 mm gesamt)', v[0].werte[1], v[0].werte[2]];
    expect(() => ladeFestartikel(d)).toThrow();
  });

  it('weist einen Preis bei „auf Anfrage“ ab', () => {
    const d = kopie();
    d.artikel[0] = { ...d.artikel[0], availability: 'auf-anfrage', priceCents: 1990, merkmale: undefined, varianten: undefined };
    expect(() => ladeFestartikel(d)).toThrow();
  });

  it('ein gepflegter Artikel gleicher Kennung geht dem Festartikel vor', () => {
    const gepflegt = [{ id: BKS_PZ88_ARTIKEL_ID, slug: 'anders', name: 'gepflegt' }];
    const zusammen = mitFestartikeln(gepflegt, FESTARTIKEL);
    expect(zusammen.filter((a) => a.id === BKS_PZ88_ARTIKEL_ID)).toEqual([gepflegt[0]]);
    expect(zusammen).toHaveLength(FESTARTIKEL.length);
  });
});

describe('Herstellerartikel auf Anfrage (A-124)', () => {
  const anfrage = () => FESTARTIKEL.filter((a) => a.availability === 'auf-anfrage');
  const hersteller = new Set(['bks', 'abus', 'burg-waechter']);

  it('führt Artikel von BKS, ABUS und BURG-WÄCHTER ohne Preis und ohne Varianten', () => {
    const herstellerArtikel = anfrage().filter((a) => a.manufacturerId);
    // Vier BKS-Panikschlösser stehen seit REQ-52 in einem Artikel (19 → 16).
    expect(herstellerArtikel.length).toBeGreaterThanOrEqual(16);
    for (const id of hersteller) expect(herstellerArtikel.some((a) => a.manufacturerId === id)).toBe(true);
    for (const a of anfrage()) {
      // Ohne Kennung nur die allgemeinen Artikelarten (M5): Platzhalter statt Hersteller, nie als Marke gezeigt.
      if (a.manufacturerId) expect(hersteller.has(a.manufacturerId), a.id).toBe(true);
      else expect(a.manufacturer, a.id).toBe('[Hersteller nach Absprache]');
      expect(a.priceCents).toBe(0);
      expect(a.varianten ?? []).toEqual([]);
      expect(a.description).toContain('auf Anfrage');
    }
  });

  it('hält die allgemeinen Artikelarten aus Suchmaschinen, Herstellerartikel bleiben auffindbar (R3)', () => {
    const allgemein = anfrage().filter((a) => !a.manufacturerId);
    // Notausgangsverschluss und elektrisch gesteuerte Fluchttüranlage sind entfallen (REQ-53, 22 → 20).
    expect(allgemein.length).toBeGreaterThanOrEqual(20);
    for (const a of allgemein) expect(a.seo.noindex, a.id).toBe(true);
    for (const a of anfrage().filter((x) => x.manufacturerId)) expect(a.seo.noindex, a.id).toBeUndefined();
  });

  it('zeigt keine Herstellerbilder und keinen Partner- oder Händleranschein', () => {
    for (const a of anfrage()) {
      expect(a.gallery).toEqual([]);
      expect(JSON.stringify(a)).not.toMatch(/partner|vertragshändler|autorisiert|offizieller händler|https?:\/\//i);
    }
  });
});

/*
 * Produkt-Symbolbilder (A-130): Jeder Festartikel zeigt ohne Foto ein Bild der Familie K aus dem Bildregister,
 * auf Karte, Artikelseite und im Warenkorb mit der Zeile „Symbolbild“ (R7). In die Strukturdaten kommen nur
 * echte Fotos (R8).
 */
/*
 * Runde 9 (A-162) hat die Lücken gefüllt: K27 (Schlüsseltresor, Ersatz für das verworfene Wandbild aus A-132) und
 * K29 bis K44 (Artikelarten aus M5). Offen bleiben zwei Artikelarten, deren Bild die Runde nicht geliefert hat; sie
 * zeigen bis zur Lieferung den Platzhalter. Ein geliefertes Bild wird gebunden und der Artikel aus der Liste genommen.
 */
const BILD_FOLGT = ['querriegelschloss', 'feststellanlage'];

/** Artikelarten mit Symbolbild aus Runde 9, in der Reihenfolge der Aufträge K29a bis K44a. */
const RUNDE_9: Record<string, string> = {
  'einsteckschloss-fuer-buntbartschluessel': 'K29',
  mehrfachverriegelung: 'K30',
  kastenzusatzschloss: 'K32',
  bandseitensicherung: 'K33',
  'obenliegender-tuerschliesser': 'K34',
  bodentuerschliesser: 'K35',
  'paniktuerverschluss-mit-stange': 'K37',
  wechselgarnitur: 'K40',
  schutzbeschlag: 'K41',
  'elektronischer-tuerbeschlag': 'K42',
  motorschloss: 'K43',
  'elektrischer-tueroeffner': 'K44',
};

describe('Produkt-Symbolbilder der Festartikel (A-130)', () => {
  it('jeder Festartikel außer den offenen Aufträgen trägt eine bildId, die im Bildregister als Symbolbild steht', async () => {
    const { bildAusRegister } = await import('@/bilder/register');
    for (const slug of BILD_FOLGT) expect(FESTARTIKEL.some((a) => a.slug === slug), slug).toBe(true);
    for (const a of FESTARTIKEL) {
      if (BILD_FOLGT.includes(a.slug)) {
        expect(a.image.bildId, a.id).toBeUndefined();
        continue;
      }
      expect(a.image.bildId, a.id).toMatch(/^K\d{2}$/);
      const eintrag = bildAusRegister(a.image.bildId!);
      expect(eintrag, `${a.id}: ${a.image.bildId}`).toBeDefined();
      expect(eintrag!.symbolbild, `${a.id}: ${a.image.bildId}`).toBe(true);
    }
  });

  it('ordnet die Motive zu: Lieferumfang, Wendeschlüssel, Fenster, Vorhangschloss, Antrieb, Knauf, Tresor', () => {
    const id = (slug: string) => FESTARTIKEL.find((a) => a.slug === slug)?.image.bildId;
    expect(pz88().image.bildId).toBe('K22');
    for (const slug of ['bks-janus8000', 'bks-helius4000', 'abus-ec550']) expect(id(slug), slug).toBe('K23');
    for (const slug of ['abus-fts96', 'abus-fts88', 'burg-waechter-winsafe-ws-22']) expect(id(slug), slug).toBe('K25');
    expect(id('abus-65-vorhangschloss')).toBe('K26');
    for (const slug of ['abus-keygarage-787', 'burg-waechter-key-safe-30-sb']) expect(id(slug), slug).toBe('K27');
    expect(id('abus-hometec-pro-cfa3100')).toBe('K28');
    expect(id('burg-waechter-secuentry-home-5000-cyl')).toBe('K24');
    // Artikelarten aus M5 mit einem passenden Symbolbild des Registers (Familie K, Kategoriebilder).
    expect(id('panikschloss-auf-anfrage')).toBe('K10');
    for (const slug of ['drueckergarnitur', 'feuerschutz-drueckergarnitur']) expect(id(slug), slug).toBe('K11');
    expect(id('schutzbeschlag-mit-zylinderabdeckung')).toBe('K12');
    expect(id('einsteckschloss-fuer-profilzylinder')).toBe('K13');
    for (const slug of ['wandleser', 'transponder-und-karten']) expect(id(slug), slug).toBe('K09');
    // Artikelarten aus M5 mit eigenem Symbolbild aus Runde 9 (A-162).
    for (const [slug, bildId] of Object.entries(RUNDE_9)) expect(id(slug), slug).toBe(bildId);
  });

  it('weist eine bildId außerhalb der Familie K ab', () => {
    const daten = kopie();
    (daten.artikel[0].image as Record<string, unknown>).bildId = 'E01';
    expect(() => ladeFestartikel(daten)).toThrow(/ungültig/);
  });

  it('nimmt das Symbolbild nicht in die Strukturdaten auf', async () => {
    const { produktJsonLd } = await import('./artikel');
    const graph = produktJsonLd(pz88(), 'https://beispiel.test');
    expect(graph).not.toBeNull();
    expect(JSON.stringify(graph)).not.toContain('"image"');
  });
});

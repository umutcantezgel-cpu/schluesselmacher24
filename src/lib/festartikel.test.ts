import { describe, expect, it } from 'vitest';

import roh from '../../content/festartikel.json';
import { BKS_PZ88_ARTIKEL_ID, EIGENE_ARTIKELSEITEN, FESTARTIKEL, ladeFestartikel, mitFestartikeln } from './festartikel';
import { artikelVerfuegbarkeit } from './varianten';

/*
 * Festartikel (A-124): Daten aus content/festartikel.json, geprüft beim Laden.
 * BKS PZ88 nach der Shopvorgabe vom 10.12.2026 (Aufbau) und der Preisliste vom 11.12.2026 (Preise,
 * Zusatzschlüssel, Lieferzeit; A-129): 29 Größen, VS/GS, ohne/mit beidseitiger Gefahrenfunktion; bei 27-mm-Maßen
 * nur „Ohne Gefahrenfunktion“ → 104 Varianten.
 */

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

  it('hat 104 Varianten: 27er nur ohne Gefahrenfunktion, alle übrigen in vier Ausführungen', () => {
    const v = pz88().varianten!;
    expect(v).toHaveLength(104);
    for (const g of pz88().merkmale![0].werte) {
      const zur = v.filter((x) => x.werte[0] === g);
      const ist27 = g.startsWith('27/');
      expect(zur).toHaveLength(ist27 ? 2 : 4);
      if (ist27) expect(zur.every((x) => x.werte[2] === 'Ohne Gefahrenfunktion')).toBe(true);
    }
  });

  it('nennt Modellnummer, Preis und Kennung je Variante passend zur Ausführung', () => {
    for (const v of pz88().varianten!) {
      expect(v.priceCents).toBeGreaterThan(0);
      expect(v.artikelnummer).toBe(v.werte[2] === 'Ohne Gefahrenfunktion' ? 'BKS 8800' : 'BKS 8812');
      const [a, i] = v.werte[0].split(' ')[0].split('/');
      const s = v.werte[1] === 'Gleichschließend' ? 'gs' : 'vs';
      const g = v.werte[2] === 'Ohne Gefahrenfunktion' ? 'ohne' : 'ngf';
      expect(v.id).toBe(`pz88-${a}-${i}-${s}-${g}`);
    }
  });

  it('übernimmt Stichproben der Preisliste vom 11.12.2026 genau (Cent)', () => {
    const preis = (id: string) => pz88().varianten!.find((v) => v.id === id)?.priceCents;
    expect(preis('pz88-27-27-vs-ohne')).toBe(1690);
    expect(preis('pz88-27-27-gs-ohne')).toBe(2090);
    expect(preis('pz88-27-50-gs-ohne')).toBe(3090);
    expect(preis('pz88-31-31-gs-ngf')).toBe(2690);
    expect(preis('pz88-31-40-vs-ohne')).toBe(2590);
    expect(preis('pz88-35-35-gs-ohne')).toBe(2990);
    expect(preis('pz88-45-60-gs-ngf')).toBe(5690);
    expect(preis('pz88-50-50-vs-ngf')).toBe(4890);
    expect(preis('pz88-27-27-vs-ngf')).toBeUndefined();
  });

  it('folgt dem Aufbau der Liste: GS 4,00 € über VS, mit Gefahrenfunktion 2,00 € über ohne', () => {
    const v = pz88().varianten!;
    const preis = (g: string, s: string, f: string) => v.find((x) => x.werte[0] === g && x.werte[1] === s && x.werte[2] === f)?.priceCents;
    for (const g of pz88().merkmale![0].werte) {
      const vs = preis(g, 'Verschiedenschließend', 'Ohne Gefahrenfunktion')!;
      expect(preis(g, 'Gleichschließend', 'Ohne Gefahrenfunktion')).toBe(vs + 400);
      if (!g.startsWith('27/')) {
        expect(preis(g, 'Verschiedenschließend', 'Mit beidseitiger Gefahrenfunktion')).toBe(vs + 200);
        expect(preis(g, 'Gleichschließend', 'Mit beidseitiger Gefahrenfunktion')).toBe(vs + 600);
      }
    }
    expect(Math.min(...v.map((x) => x.priceCents))).toBe(1690);
    expect(Math.max(...v.map((x) => x.priceCents))).toBe(5690);
    expect(pz88().priceCents).toBe(1690);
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

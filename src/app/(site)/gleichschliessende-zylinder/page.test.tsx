import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Bildstellenfotos, CylinderCatalog } from '@/lib/types';

/* Rubrikseite (FA-SHOP-04, Nachbesserung): Ein Eintrag mit dem Haken „Preis nicht bestätigt“ nennt
 * keinen Betrag, sondern „Preis auf Anfrage“. Ohne Haken bleibt die Seite wie bisher. */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/gleichschliessende-zylinder',
  useSearchParams: () => new URLSearchParams(),
}));

const zustand: { katalog: CylinderCatalog | null; fotos: Bildstellenfotos } = { katalog: null, fotos: {} };

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  return {
    // Bildstellen (FA-INHALT-04): ohne Datenbank keine Fotos, jede Stelle zeigt ihre Zeichnung.
    getBildstellen: async () => zustand.fotos,
    getRubrik: async () => null,
    getPageContent: async () => null,
    getCollection: async () => zustand.katalog,
    getCodeLines: async () => defaults.codeLines(),
    getHersteller: async () => defaults.hersteller(),
    // Ab-Preis an den BKS-Wegen (A-118) aus der Preisliste der Vorgaben.
    getBksPz88: async () => defaults.bksPz88(),
    getAbusMagtec: async () => defaults.abusMagtec(),
    // Einstellungen für das Abschlussband der Seite (Fusionslauf T3).
    getSettings: async () => defaults.settings(),
    // Tutorial-Hinweis der Seite (FA-INHALT-01B): hier ohne zugeordnetes Tutorial.
    getTutorialsFuer: async () => [],
  };
});

const { default: Seite } = await import('./page');
const { cylinderCatalog } = await import('@/lib/data/defaults/cylinders');
const { formatCents } = await import('@/lib/format');

/** Text ohne Tags, damit Beträge unabhängig vom Markup gefunden werden. */
async function seitenText(): Promise<string> {
  return renderToStaticMarkup(await Seite()).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
}

/** Betrag so, wie formatCents ihn ausgibt, mit normalem Leerzeichen. */
const euro = (cents: number) => formatCents(cents).replace(/\s/g, ' ');

describe('Rubrikseite Gleichschließende Zylinder: Sperre für unbestätigte Preise', () => {
  beforeEach(() => {
    zustand.katalog = cylinderCatalog();
  });

  it('nennt ohne Haken Grundpreis, Längenaufpreis und Schlüsselpreis wie bisher', async () => {
    const katalog = zustand.katalog!;
    const halb = katalog.forms.find((f) => f.id === 'halbzylinder')!;
    const text = await seitenText();
    expect(text).toContain(euro(halb.basePriceCents));
    expect(text).toContain(`jeder weitere kostet ${euro(katalog.keyPriceCents)}`);
    expect(text).not.toContain('Preis auf Anfrage');
    expect(text).toContain('bestellen direkt');
  });

  it('zeigt bei einer Bauform mit Haken keinen Betrag und keinen Längenaufpreis', async () => {
    const katalog = zustand.katalog!;
    // Eindeutiger Testbetrag, damit kein anderer Preis der Seite zufällig gleich lautet.
    const halb = katalog.forms.find((f) => f.id === 'halbzylinder')!;
    halb.basePriceCents = 98_765;
    halb.lengthSurchargeCents = 4_321;
    halb.priceUnconfirmed = true;
    const text = await seitenText();
    expect(text).toContain('Preis auf Anfrage');
    expect(text).not.toContain(euro(98_765));
    expect(text).not.toContain(euro(4_321));
    expect(text).toContain('Diese Bauform schicken Sie uns als Anfrage.');
    // Andere Bauformen bleiben bestellbar, der Kopf bleibt.
    expect(text).toContain('bestellen direkt');
  });

  it('zeigt bei Funktion, Option und Schlüsselpreis mit Haken keinen Betrag', async () => {
    const katalog = zustand.katalog!;
    const fn = katalog.functions.find((f) => f.active && f.surchargeCents > 0)!;
    fn.surchargeCents = 87_654;
    fn.priceUnconfirmed = true;
    const extra = katalog.extras.find((e) => e.active)!;
    extra.priceCents = 76_543;
    extra.priceUnconfirmed = true;
    katalog.keyPriceCents = 65_432;
    katalog.keyPriceUnconfirmed = true;
    const text = await seitenText();
    for (const betrag of [87_654, 76_543, 65_432]) expect(text).not.toContain(euro(betrag));
    expect(text).toContain('den Preis für jeden weiteren nennen wir auf Anfrage');
  });

  it('verspricht keinen Direktkauf, wenn keine Bauform bestellbar ist', async () => {
    for (const form of zustand.katalog!.forms) form.priceUnconfirmed = true;
    const text = await seitenText();
    expect(text).not.toContain('bestellen direkt');
    expect(text).toContain('bekommen ein Angebot');
  });
});

/* Kaufweg (Dokument 05, 4.5c; Dokument 09, 3.8): Die Bauform-Bilder stehen neben dem Grundpreis,
 * darum trägt jedes generierte Bild die Zeile „Symbolbild“ (Livegang 14). */
describe('Rubrikseite Gleichschließende Zylinder: Kennzeichnung der Bauform-Bilder', () => {
  beforeEach(() => {
    zustand.katalog = cylinderCatalog();
  });

  it('zeigt unter Doppel-, Knauf- und Halbzylinder die Zeile „Symbolbild“', async () => {
    const { bildAusRegister } = await import('@/bilder/register');
    const html = renderToStaticMarkup(await Seite());
    const figuren = html.match(/<figure\b[\s\S]*?<\/figure>/g) ?? [];
    for (const id of ['K19', 'K20', 'K21']) {
      const alt = bildAusRegister(id)?.alt;
      expect(alt, id).toBeTruthy();
      const figur = figuren.find((f) => f.includes(`alt="${alt}"`));
      expect(figur, id).toBeDefined();
      expect(figur, id).toMatch(/<figcaption[^>]*>Symbolbild<\/figcaption>/);
    }
  });
});

/* Schließplan in der Spalte „Gleichschließung“ (A-119, V-04): nur, wenn kaufkarten(['schliessplan']) eine Karte
 * liefert; mit einem Hersteller im Katalog macht der Planer ein Angebot, ohne bestellbare Bauform gibt es nur
 * eine Anfrage. Erfundene Testdaten (G4). */
describe('Rubrikseite Gleichschließende Zylinder: Schließplan in der Abgrenzung', () => {
  beforeEach(() => {
    zustand.katalog = cylinderCatalog();
  });

  async function abgrenzung(): Promise<string> {
    const html = renderToStaticMarkup(await Seite());
    const start = html.indexOf('id="abgrenzung"');
    expect(start).toBeGreaterThan(-1);
    return html.slice(start, html.indexOf('</section>', start));
  }

  it('führt neben „Zum Konfigurator“ in den Schließplan-Planer, vor der Spalte „Schließanlage“', async () => {
    const { SCHLIESSPLAN_PFAD } = await import('@/components/shop/zylinder-kauf-abschnitt');
    const teil = await abgrenzung();
    const plan = teil.indexOf(`href="${SCHLIESSPLAN_PFAD}"`);
    expect(plan).toBeGreaterThan(teil.indexOf('href="/gleichschliessende-zylinder/konfigurator"'));
    expect(plan).toBeLessThan(teil.indexOf('Schließanlage</h3>'));
    expect(teil).toContain('Schließplan selbst anlegen');
  });

  it('ohne Kaufkarte kein Verweis: mit Hersteller im Katalog oder ohne bestellbare Bauform', async () => {
    const { SCHLIESSPLAN_PFAD } = await import('@/components/shop/zylinder-kauf-abschnitt');
    zustand.katalog = {
      ...cylinderCatalog(),
      manufacturers: [{ id: 'h-test', name: 'Testhersteller', active: true, description: '', surchargeCentsPerCylinder: 500, forms: [], components: [] }],
    } as CylinderCatalog;
    expect(await abgrenzung()).not.toContain(SCHLIESSPLAN_PFAD);
    zustand.katalog = cylinderCatalog();
    for (const form of zustand.katalog.forms) form.priceUnconfirmed = true;
    const teil = await abgrenzung();
    expect(teil).not.toContain(SCHLIESSPLAN_PFAD);
    expect(teil).toContain('Zum Konfigurator');
  });
});

/* Schnitt durch den Zylinder (K-01): Eine einzige Zeichnung, und Hinweispunkte liegen nur darüber, solange
 * die Bildstelle kein Foto hat (ein Foto hat keine Lagen für die Punkte, dann steht nur die Liste darunter). */
describe('Rubrikseite Gleichschließende Zylinder: Zeichnung und Hinweispunkte am Schnitt', () => {
  beforeEach(() => {
    zustand.katalog = cylinderCatalog();
    zustand.fotos = {};
  });

  it('zeichnet den Schnitt nur einmal', async () => {
    const html = renderToStaticMarkup(await Seite());
    // Ein SVG je Zeichnung: Rahmen mit Bildbeschriftung (`role="img" aria-label`), der Titel steht im SVG auch als <title>.
    expect(html.split('role="img" aria-label="Stiftzuhaltung: Der Schlüssel passt"').length - 1).toBe(1);
    expect(html).not.toContain('Schnitt durch einen Profilzylinder mit Bauteilen');
  });

  it('legt ohne Foto die Hinweispunkte über die Zeichnung, mit Verweisen auf die Liste', async () => {
    const html = renderToStaticMarkup(await Seite());
    expect(html).toContain('aria-label="Bauteile im Schnitt durch den Profilzylinder"');
    expect(html).toContain('aria-describedby="stiftzuhaltung-feder"');
    expect(html).toContain('<dd id="stiftzuhaltung-feder"');
    expect(html).toContain('Auf größeren Bildschirmen zeigen Punkte in der Zeichnung, wo es sitzt.');
  });

  it('zeigt mit Foto der Bildstelle keine Punkte, nur die Liste mit dem Satz ohne Verweis auf Punkte', async () => {
    zustand.fotos = { 'gleichschliessend-stifte': { url: '/medien/stifte.jpg', alt: 'Schnitt durch einen Zylinder' } };
    const html = renderToStaticMarkup(await Seite());
    expect(html).not.toContain('aria-describedby="stiftzuhaltung-');
    expect(html).not.toContain('aria-label="Bauteile im Schnitt durch den Profilzylinder"');
    expect(html).toContain('<dd id="stiftzuhaltung-feder"');
    expect(html).toContain('Die Liste unter der Zeichnung erklärt jedes Bauteil.</p>');
    expect(html).not.toContain('Auf größeren Bildschirmen');
  });
});

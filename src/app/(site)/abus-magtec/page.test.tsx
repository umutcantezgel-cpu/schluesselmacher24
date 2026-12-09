import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { AbusMagtecDaten } from '@/lib/abus-magtec/typen';

/*
 * Seiten ABUS Magtec.1500 (Paket B28-MAGTEC-01): Übersicht und beide Wege, gerendert wie auf dem Server. Preise
 * stehen nur so, wie die Formel sie aus den Daten rechnet; Abgrenzung zu elektronischen Systemen, Messhilfe,
 * Preistabellen und Beispiele. Solange `preiseBestaetigt` false ist, steht überall „Preise in Abstimmung,
 * Bestellung bald möglich“; mit true verschwindet der Hinweis (Freigabe als Datenwechsel). Seit A-121 stehen die
 * Daten auf true; der gesperrte Zustand wird in den Tests ausdrücklich erzeugt.
 */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/abus-magtec',
  useSearchParams: () => new URLSearchParams(),
}));

// Server-Aktionen: Die Seite rendert nur; gesendet wird hier nichts.
vi.mock('@/lib/actions/records', () => ({ submitRecord: vi.fn() }));
vi.mock('@/lib/actions/formular', () => ({ formularStarten: async () => ({ start: 'test' }) }));

const zustand: { daten: AbusMagtecDaten | null; fotos: Record<string, unknown> } = { daten: null, fotos: {} };

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  return {
    // Bildstellen (FA-INHALT-04): ohne Datenbank keine Fotos, jede Stelle zeigt ihre Zeichnung.
    // Für die Bildprüfung (A-119) lässt sich ein erfundenes Foto zuordnen.
    getBildstellen: async () => zustand.fotos,
    getPageContent: async () => null,
    getAbusMagtec: async () => zustand.daten,
    getCollection: async (name: keyof typeof defaults) => defaults[name](),
    getSettings: async () => defaults.settings(),
  };
});

const { defaults } = await import('@/lib/data/defaults');
const { formatCents } = await import('@/lib/format');
const { PREISE_IN_ABSTIMMUNG } = await import('@/lib/zylindersystem/kern');
const { default: Uebersicht, generateMetadata } = await import('./page');
const { default: Einzel, generateMetadata: einzelMetadaten } = await import('./einzelschliessung/page');
const { default: Gleich, generateMetadata: gleichMetadaten } = await import('./gleichschliessend/page');

/** Text ohne Tags, Leerraum vereinheitlicht (auch geschützte Leerzeichen der Beträge). */
async function text(seite: () => Promise<React.ReactElement>): Promise<string> {
  return renderToStaticMarkup(await seite()).replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/\s+/g, ' ');
}
async function html(seite: () => Promise<React.ReactElement>): Promise<string> {
  return renderToStaticMarkup(await seite());
}
const euro = (cents: number) => formatCents(cents).replace(/\s/g, ' ');
/** Tabellenzelle wie im Briefing, ohne Währungszeichen. */
const zelle = (cents: number) => euro(cents).replace(' €', '');

beforeEach(() => {
  zustand.daten = defaults.abusMagtec();
  zustand.fotos = {};
});

describe('Übersicht /abus-magtec', () => {
  it('erklärt Magtec nur mit Angaben aus dem Briefing und grenzt es von elektronischen Systemen ab', async () => {
    const daten = defaults.abusMagtec();
    const t = await text(Uebersicht);
    expect(t).toContain(daten.angebot);
    expect(t).toContain(daten.laenge);
    expect(t).toContain(daten.lieferumfang);
    expect(t).toContain('Das ist keine elektronische Schließanlage.');
    expect(t).toContain('getrennt von BKS ixalo, RFID und den BKS-Hotelanwendungen');
    for (const hinweis of Object.values(daten.hinweise)) expect(t).toContain(hinweis);
    expect(await html(Uebersicht)).toContain('href="/elektronische-zutrittsloesungen"');
    // Keine erfundenen Angaben: keine Zertifikate, Klassen oder Typnummern.
    expect(t).not.toMatch(/SKG|DIN EN|Klasse|Servicetyp/);
  });

  it('zeigt das Preisraster als lesbare Tabellen mit allen Werten des Briefings', async () => {
    const h = await html(Uebersicht);
    const t = await text(Uebersicht);
    expect((h.match(/<table/g) ?? []).length).toBe(4);
    expect(h).toContain('scope="row"');
    expect(h).toContain('scope="col"');
    for (const cents of [4990, 11390, 5490, 11890, 3990, 7190, 6190]) expect(t).toContain(zelle(cents));
    expect(t).toContain('30/10');
    expect(t).toContain('70/10');
    // Rechenbeispiel 30/45 Standard und Beispiel der gleichen Schließung.
    expect(t).toContain(euro(6190));
    expect(t).toContain(euro(9980));
    expect(t).toContain(euro(1980));
    expect(t).toContain('6 gleiche Schlüssel');
    expect(t).toContain(euro(2990));
  });

  it('rechnet mit den Daten, nicht mit festen Zahlen', async () => {
    const daten = defaults.abusMagtec();
    zustand.daten = { ...daten, regeln: { ...daten.regeln, doppelzylinderCents: 98_765 } };
    const t = await text(Uebersicht);
    expect(t).toContain(euro(98_765));
    expect(t).not.toContain(euro(4990));
  });

  it('Preise in Abstimmung: Hinweis sichtbar, Wege führen in die kostenlose Anfrage', async () => {
    zustand.daten = { ...defaults.abusMagtec(), preiseBestaetigt: false };
    const t = await text(Uebersicht);
    expect(t).toContain(PREISE_IN_ABSTIMMUNG);
    expect(t).toContain('als kostenlose Anfrage');
    expect(t).toContain('Warum kann ich noch nicht direkt bestellen?');
    expect(t).toContain('Geführte Anfrage');
  });

  it('mit freigegebenen Preisen (Daten seit A-121) verschwindet der Hinweis', async () => {
    expect(zustand.daten?.preiseBestaetigt).toBe(true);
    const t = await text(Uebersicht);
    expect(t).not.toContain(PREISE_IN_ABSTIMMUNG);
    expect(t).not.toContain('Warum kann ich noch nicht direkt bestellen?');
    expect(t).toContain('erst dann im Warenkorb');
    expect(t).toContain('Direkt kaufen');
  });

  it('zwei gleich große Wegkarten, Messhilfe, Fragen in den Strukturdaten und eine eigene canonical', async () => {
    const h = await html(Uebersicht);
    expect(h).toContain('href="/abus-magtec/einzelschliessung"');
    expect(h).toContain('href="/abus-magtec/gleichschliessend"');
    expect(h).toMatch(/<h3[^>]*>Einzelschließung<\/h3>/);
    expect(h).toMatch(/<h3[^>]*>Gleichschließende Gruppe<\/h3>/);
    expect(h).toContain('id="messen"');
    expect(h).toContain('"@type":"FAQPage"');
    expect((await generateMetadata()).alternates?.canonical).toBe('/abus-magtec');
  });
});

describe('Wege', () => {
  it('Einzelschließung: Bauformen, Funktionen, Maße 30 bis 70 mm, drei Schlüssel je Zylinder, Preis mit Hinweis', async () => {
    zustand.daten = { ...defaults.abusMagtec(), preiseBestaetigt: false };
    const t = await text(Einzel);
    for (const teil of ['Bauform', 'Doppelzylinder', 'Knaufzylinder', 'Halbzylinder', 'Funktion', 'Not- und Gefahrenfunktion heißt', 'Außenmaß A', 'Innenmaß B']) {
      expect(t).toContain(teil);
    }
    expect(t).toContain('Mit Not- und Gefahrenfunktion');
    expect(t).toContain('Möglich: 30 bis 70 mm');
    expect(t).toContain(`3 sind enthalten, jeder weitere kostet ${euro(990)}. Möglich sind 3 bis 50.`);
    expect(t).toContain(euro(4990));
    expect(t).toContain('Kennung MAGTEC-DZ-30-30');
    expect(t).toContain(PREISE_IN_ABSTIMMUNG);
    expect(t).not.toMatch(/Servicetyp/);
    expect((await einzelMetadaten()).alternates?.canonical).toBe('/abus-magtec/einzelschliessung');
  });

  it('gleichschließend: Gruppe mit Name, Schlüssel je Zylinder der Gruppe, Live-Preis', async () => {
    zustand.daten = { ...defaults.abusMagtec(), preiseBestaetigt: false };
    const t = await text(Gleich);
    expect(t).toContain('Schließgruppe 1');
    expect(t).toContain('Name der Gruppe (freiwillig)');
    expect(t).toContain('Schlüssel für diese Gruppe');
    expect(t).toContain('3 sind enthalten (3 je Zylinder)');
    expect(t).toContain('Weitere Schließgruppe anlegen');
    expect(t).toContain('Summe der Gruppe');
    expect(t).toContain(euro(4990));
    expect(t).toContain(PREISE_IN_ABSTIMMUNG);
    expect((await gleichMetadaten()).alternates?.canonical).toBe('/abus-magtec/gleichschliessend');
  });

  it('mit freigegebenen Preisen (Daten seit A-121) wie BKS PZ 88: Versand im Warenkorb, kein Hinweis auf die Abstimmung', async () => {
    expect(zustand.daten?.preiseBestaetigt).toBe(true);
    for (const seite of [Einzel, Gleich]) {
      const t = await text(seite);
      expect(t).toContain('Die Versandart wählen Sie im Warenkorb.');
      expect(t).not.toContain(PREISE_IN_ABSTIMMUNG);
    }
  });
});

/* Produktbild der Übersicht (A-119): Ohne Foto des Betriebs steht das Symbolbild der Bauform (abus-magtec → SYSTEM_BILD)
 * mit der Zeile „Symbolbild“, statt einer leeren Bildstelle; ein Foto der Bildstelle „abus-magtec-produkt“ geht vor. */
describe('Übersicht /abus-magtec: Produktbild', () => {
  it('zeigt ohne Foto das Symbolbild mit der Zeile „Symbolbild“', async () => {
    const { SYSTEM_BILD } = await import('@/lib/shop/kategorie-bild');
    const { bildAusRegister } = await import('@/bilder/register');
    const eintrag = bildAusRegister(SYSTEM_BILD['abus-magtec']);
    expect(eintrag?.symbolbild).toBe(true);
    const h = await html(() => Uebersicht());
    const figur = (h.match(/<figure\b[\s\S]*?<\/figure>/g) ?? []).find((f) => f.includes(`alt="${eintrag!.alt}"`));
    expect(figur).toBeDefined();
    expect(figur).toMatch(/<figcaption[^>]*>Symbolbild<\/figcaption>/);
    expect(h).not.toMatch(/data-bild-id="E0[34]"/);
  });

  it('ein Foto der Bildstelle hat Vorrang, dann ohne Zeile „Symbolbild“', async () => {
    const { SYSTEM_BILD } = await import('@/lib/shop/kategorie-bild');
    const { bildAusRegister } = await import('@/bilder/register');
    zustand.fotos = { 'abus-magtec-produkt': { url: '/api/medien/file/test-produkt.png', alt: 'Erfundenes Testfoto ABUS Magtec', width: 800, height: 600 } };
    const h = await html(() => Uebersicht());
    expect(h).toContain('alt="Erfundenes Testfoto ABUS Magtec"');
    expect(h).not.toContain(`alt="${bildAusRegister(SYSTEM_BILD['abus-magtec'])!.alt}"`);
  });
});

import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { AbusMagtecDaten } from '@/lib/abus-magtec/typen';

/*
 * Seiten ABUS Magtec (Paket B28-MAGTEC-01): Übersicht und beide Wege, gerendert wie auf dem Server. Preise
 * stehen nur so, wie die Formel sie aus den Daten rechnet; Abgrenzung zu elektronischen Systemen, Messhilfe,
 * Preistabellen und Beispiele. Solange `preiseBestaetigt` false ist, steht überall „Preise in Abstimmung,
 * Bestellung bald möglich“; mit true verschwindet der Hinweis (Freigabe als Datenwechsel). Seit A-202 stehen die
 * Daten auf false, bis der Inhaber die neuen Preise bestätigt; der freigegebene Zustand wird ausdrücklich erzeugt.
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
const { default: Sperr, generateMetadata: sperrMetadaten } = await import('./sperrschliessung/page');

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

  it('nennt den modularen Aufbau mit Stahlsteg und den Umbau, mit Schnittansicht ohne Stifte (REQ-25, REQ-33)', async () => {
    const h = await html(Uebersicht);
    const t = await text(Uebersicht);
    expect(t).toContain('Modular mit Stahlsteg');
    expect(t).toContain('Falls falsch gemessen wurde, senden Sie den Zylinder zurück, wir passen ihn an und schicken ihn neu raus.');
    expect(h).toContain('data-schnittansicht');
    expect(h).toContain('Module zu beiden Seiten sitzen auf einem durchgehenden Steg aus Stahl.');
    // Magtec arbeitet mit Magnettechnologie im Schlüssel: kein Stiftschnitt als Darstellung von Magtec.
    expect(h).not.toMatch(/Trennlinie|Fünf Stifte/);
    expect(h).not.toContain('data-zeichnung="DE-06"');
  });

  it('nimmt andere Maße als Anfrage auf und nennt 28er-Maße nur für Vitess und Bravus (A-202)', async () => {
    const t = await text(Uebersicht);
    expect(t).toContain(defaults.abusMagtec().hinweise.sondermasse);
    expect(t).toContain('Anderes Maß im Konfigurator eintragen');
    expect(t).not.toContain('27/30');
    expect(t).not.toContain('Verkürzt 28/32');
  });

  it('stellt Magtec 1500 und 2500 mit Technik und Grundpreis nebeneinander (A-202)', async () => {
    const t = await text(Uebersicht);
    for (const modell of defaults.abusMagtec().modelle) {
      expect(t).toContain(modell.name);
      expect(t).toContain(modell.technik);
    }
    expect(t).toContain('Magtec 1500 oder Magtec 2500?');
    expect(t).toContain(`Doppelzylinder 30/30 mm ${euro(4490)} ${euro(4990)}`);
    expect(t).toContain(`Knaufzylinder 30/30 mm ${euro(4990)} ${euro(5490)}`);
    expect(t).toContain(`Halbzylinder 30/10 mm ${euro(3490)} ${euro(3990)}`);
  });

  it('führt ABUS Vitess und Bravus ohne Preis in die Anfrage für Schließanlagen (A-202)', async () => {
    const h = await html(Uebersicht);
    const start = h.indexOf('>ABUS Vitess und ABUS Bravus</h3>');
    expect(start).toBeGreaterThan(-1);
    const abschnitt = h.slice(start, h.indexOf('</section>', start));
    expect(abschnitt).toContain('href="/schliessanlagen/konfigurator"');
    expect(abschnitt).toContain('Jede Schließanlage bekommt ein eigenes Angebot.');
    expect(abschnitt).not.toMatch(/\d,\d{2}/);
  });

  it('unterscheidet Erstauslieferung und Nachbestellung auf der Seite und in beiden Konfiguratoren (REQ-28)', async () => {
    const daten = defaults.abusMagtec();
    zustand.daten = daten;
    for (const seite of [Uebersicht, Einzel, Sperr]) {
      const t = await text(seite);
      expect(t).toContain(`Erstauslieferung: aktuell ${euro(890)} je Schlüssel, wenn Sie ihn gleich mitbestellen.`);
      expect(t).toContain('Bei Nachbestellungen (ab dem 6. Monat) gelten höhere Preise.');
      expect(t).toContain(`Zurzeit kostet ein nachbestellter Einzelschlüssel ${euro(2990)}.`);
    }
  });

  it('erklärt die Sperrschließung mit Sicherungskarte vor den Wegen und nennt die Grenze von 20 Zylindern (REQ-22, REQ-30)', async () => {
    const h = await html(Uebersicht);
    const erklaerung = h.indexOf('Haben Sie eine Sperrschließung mit Sicherungskarte?');
    expect(erklaerung).toBeGreaterThan(h.indexOf('id="wege"'));
    expect(erklaerung).toBeLessThan(h.indexOf('Sperrschließung zusammenstellen'));
    const t = await text(Uebersicht);
    expect(t).toContain('Je Zusammenstellung sind bis zu 20 Zylinder möglich.');
    expect(h).not.toMatch(/gleichschließenden? Gruppe|Gruppen mit je/);
    // Unterschrift des Motivbilds und ImageObject.caption in den Strukturdaten.
    expect(h.split('In einer Sperrschließung schließen auch unterschiedlich lange Zylinder mit demselben Schlüssel').length - 1).toBe(2);
    // Nur hier ist die Anfrage zur Karte mit „ABUS Magtec“ vorbelegt.
    expect(h.slice(erklaerung, h.indexOf('Sperrschließung zusammenstellen'))).toContain('artikel=ABUS%20Magtec');
  });

  it('zeigt das Preisraster als lesbare Tabellen mit allen Werten des Briefings', async () => {
    const h = await html(Uebersicht);
    const t = await text(Uebersicht);
    // Grundpreise beider Modelle, dazu je Modell drei Doppelzylinder, Knauf und Halb.
    expect((h.match(/<table/g) ?? []).length).toBe(1 + 2 * 5);
    expect(h).toContain('scope="row"');
    expect(h).toContain('scope="col"');
    for (const cents of [4490, 10730, 4980, 11220, 5280, 11520, 4990, 11230, 3490, 6610, 5880, 5490, 11730, 3990, 7110]) expect(t).toContain(zelle(cents));
    expect(t).toContain('30/10');
    expect(t).toContain('70/10');
    // Rechenbeispiele 30/45 Standard und 30/35 mit Gefahrenfunktion, Beispiel der gleichen Schließung.
    expect(t).toContain(euro(5660));
    expect(t).toContain(euro(5370));
    expect(t).toContain(euro(8980));
    expect(t).toContain(euro(1780));
    expect(t).toContain('6 gleiche Schlüssel');
    expect(t).toContain(euro(2990));
  });

  it('rechnet mit den Daten, nicht mit festen Zahlen', async () => {
    const daten = defaults.abusMagtec();
    const [erstes, zweites] = daten.modelle;
    zustand.daten = {
      ...daten,
      regeln: { ...daten.regeln, doppelzylinderCents: 98_765 },
      modelle: [{ ...erstes, regeln: { ...erstes.regeln, doppelzylinderCents: 98_765 } }, zweites],
    };
    const t = await text(Uebersicht);
    expect(t).toContain(euro(98_765));
    expect(t).not.toContain(euro(4490));
  });

  it('Preise in Abstimmung: Hinweis sichtbar, Wege führen in die kostenlose Anfrage', async () => {
    zustand.daten = { ...defaults.abusMagtec(), preiseBestaetigt: false };
    const t = await text(Uebersicht);
    expect(t).toContain(PREISE_IN_ABSTIMMUNG);
    expect(t).toContain('als kostenlose Anfrage');
    expect(t).toContain('Warum kann ich noch nicht direkt bestellen?');
    expect(t).toContain('Geführte Anfrage');
  });

  it('mit freigegebenen Preisen verschwindet der Hinweis', async () => {
    zustand.daten = { ...defaults.abusMagtec(), preiseBestaetigt: true };
    const t = await text(Uebersicht);
    expect(t).not.toContain(PREISE_IN_ABSTIMMUNG);
    expect(t).not.toContain('Warum kann ich noch nicht direkt bestellen?');
    expect(t).toContain('erst dann im Warenkorb');
    expect(t).toContain('Direkt kaufen');
  });

  it('zwei gleich große Wegkarten, Messhilfe, Fragen in den Strukturdaten und eine eigene canonical', async () => {
    const h = await html(Uebersicht);
    expect(h).toContain('href="/abus-magtec/einzelschliessung"');
    expect(h).toContain('href="/abus-magtec/sperrschliessung"');
    expect(h).toMatch(/<h3[^>]*>Einzelschließung<\/h3>/);
    expect(h).toMatch(/<h3[^>]*>Sperrschließung<\/h3>/);
    expect((await generateMetadata()).description).toContain('als Einzelschließung oder Sperrschließung');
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
    expect(t).toContain('bereits 3 Schlüssel inklusive');
    expect(t).toContain(`0 ist möglich. Jeder weitere Schlüssel kostet ${euro(890)}`);
    expect(t).toContain(euro(4490));
    // Kein Maß ist vorbelegt, also gibt es noch keine Kennung und die Summe steht als „ab“ (REQ-62).
    expect(t).toContain(`ab ${euro(4490)}`);
    expect(t).not.toContain('Kennung MAGTEC');
    expect(t).toContain(PREISE_IN_ABSTIMMUNG);
    expect(t).not.toMatch(/Servicetyp/);
    expect((await einzelMetadaten()).alternates?.canonical).toBe('/abus-magtec/einzelschliessung');
  });

  it('Sperrschließung: eine Schließung für alle Zylinder, drei Schlüssel je Zylinder, Live-Preis (REQ-22, REQ-29)', async () => {
    zustand.daten = { ...defaults.abusMagtec(), preiseBestaetigt: false };
    const t = await text(Sperr);
    expect(t).toContain('Alle Zylinder hier schließen mit demselben Schlüssel.');
    expect(t).toContain('Name der Schließung (freiwillig)');
    expect(t).toContain('bereits 3 Schlüssel inklusive');
    expect(t).toContain('Weiteren Zylinder hinzufügen');
    expect(t).not.toContain('Schließgruppe');
    expect(t).toContain(euro(4490));
    expect(t).toContain(PREISE_IN_ABSTIMMUNG);
    expect((await sperrMetadaten()).alternates?.canonical).toBe('/abus-magtec/sperrschliessung');
  });

  it('mit freigegebenen Preisen wie BKS PZ 88: Versand im Warenkorb, kein Hinweis auf die Abstimmung', async () => {
    zustand.daten = { ...defaults.abusMagtec(), preiseBestaetigt: true };
    for (const seite of [Einzel, Sperr]) {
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

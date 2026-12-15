import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

/*
 * Paket B28-OBJEKT-02 (Briefing der Inhaberin S. 11 und 12): Hauptseite /elektronische-zutrittsloesungen mit einem
 * Unterabschnitt je System, dem Beispiel „Büro mit Haustür, Garage und Räumen; Transponderverlust“ und den Karten
 * der Objektseiten. Herstellerangaben nur belegt und mit Quelle, keine Preise, ixalo pro und BKS | smart nicht
 * veröffentlicht, beim Garagentor kein Versprechen zum Antrieb.
 */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/elektronische-zutrittsloesungen',
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  return {
    // Bildstellen (FA-INHALT-04): ohne Datenbank keine Fotos, jede Stelle zeigt ihre Zeichnung.
    getBildstellen: async () => ({}),
    getRubrik: async () => null,
    getPageContent: async () => null,
    getHersteller: async () => defaults.hersteller(),
    getSettings: async () => defaults.settings(),
    getKategorien: async () => defaults.kategorien(),
    getCollection: async () => [],
    getSystemerklaerungen: async () => defaults.systemerklaerungen(),
  };
});

vi.mock('@/components/seo/verweise', () => ({ gegenrichtung: async () => [] }));

const { default: Seite } = await import('./page');
const { ABRUF, QUELLEN, SYSTEME, TOR_HINWEIS, WANDLESER_AUSSAGEN } = await import('@/components/zutritt/systeme');
const { ZUTRITT_OBJEKTE } = await import('@/components/zutritt/objekte');

/** Sichtbarer Text ohne Tags. */
function sichtbar(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/ ([.,;:])/g, '$1');
}

const html = renderToStaticMarkup(await Seite());
const text = sichtbar(html);

/** Alle Herstellerangaben der Daten. */
const ALLE_AUSSAGEN = [...SYSTEME.flatMap((s) => s.aussagen), ...WANDLESER_AUSSAGEN];

describe('Systeme auf /elektronische-zutrittsloesungen (B28-OBJEKT-02)', () => {
  it('führt je System einen Unterabschnitt mit Anker, in der Reihenfolge des Briefings', () => {
    // Leerzeichen-normalisiert: Produktnamen mit Strich halten mit geschütztem Leerzeichen zusammen (A-177)
    expect(SYSTEME.map((s) => s.name.replace(/\s+/g, ' '))).toEqual([
      'ixalo | SE',
      'ixalo | RFID',
      'BKSremote',
      'BKS KeyManager',
      'GEMOS access',
      'BKS | hotel',
      'GEMOS hotel',
    ]);
    for (const system of SYSTEME) {
      expect(html, system.id).toContain(`id="${system.id}"`);
      expect(html, system.id).toContain(`href="#${system.id}"`);
    }
    // GEMOS hotel nur als Ausblick, ohne Funktionen; nicht gleichgesetzt mit BKS | hotel.
    const gemosHotel = SYSTEME.find((s) => s.id === 'gemos-hotel')!;
    expect(gemosHotel.ausblick).toBe(true);
    expect(gemosHotel.aussagen).toEqual([]);
    expect(gemosHotel.kurz.replace(/\s+/g, ' ')).toContain('nicht dasselbe wie BKS | hotel');
  });

  it('nennt nur belegte Angaben mit Quelle und Abrufdatum; die Herkunft steht sichtbar auf der Seite', () => {
    expect(ABRUF).toBe('2026-11-28');
    for (const aussage of ALLE_AUSSAGEN) {
      const quelle = QUELLEN[aussage.quelle];
      expect(quelle, aussage.id).toBeDefined();
      expect(quelle.urls.length, aussage.id).toBeGreaterThan(0);
      for (const url of quelle.urls) expect(url).toMatch(/^https:\/\/www\.(bks\.de|g-u\.com)\//);
      expect(text, aussage.id).toContain(aussage.text.replace(/\s+/g, ' '));
    }
    expect(text).toContain('Angaben laut Hersteller (bks.de), abgerufen am 28.11.2026.');
    expect(text).toContain('Angaben laut Hersteller (g-u.com), abgerufen am 28.11.2026.');
    expect(html).toContain('<time dateTime="2026-11-28">');
    // Kennungen sind je System eindeutig, damit Objektseiten genau eine Aussage greifen.
    for (const system of SYSTEME) {
      const ids = system.aussagen.map((a) => a.id);
      expect(new Set(ids).size, system.id).toBe(ids.length);
    }
  });

  it('lässt Unklares, Preise und nicht freigegebene Produkte weg', () => {
    // „Smart“ ist dort nur die Lizenzstufe von GEMOS access und „Smart Locks“ der Bausteine.
    expect(text).not.toMatch(/ixalo pro|BKS \| smart|BKS smart|BKS-smart/i);
    expect(text).not.toMatch(/€|\bEuro\b|Stückpreis von|ab \d/);
    // „unklar“ in der Erhebung: Zykluszahlen, Funkfrequenz, KeyManager-Kapazität, Zertifikat ohne Nummer, Relaiswerte.
    expect(text).not.toMatch(/600\.000|350\.000|868|125 kHz|64\.000|60839|0,5 A|1 A bei/);
    // Kein Unterschied zwischen SE und RFID wird behauptet, nur auf die Planung verwiesen.
    expect(text).toContain('Welches der beiden ixalo-Systeme zu Ihren Türen passt, klären wir in der Planung.');
    // Der KeyManager ist kein Zylinderartikel mit Stückpreis, GEMOS access ist Planungsanfrage.
    expect(text).toContain('Den KeyManager führen wir nicht als Artikel mit Stückpreis.');
    expect(text).toContain('GEMOS access planen wir als Projekt; einen Kaufpreis gibt es dafür nicht.');
    // BKS | hotel: „je nach Konfiguration“ und keine Zusage, dass jedes Reservierungssystem angebunden wird.
    expect(text).toContain('je nach Konfiguration');
    expect(text).toContain('Eine Verbindung mit jedem System sagen wir nicht zu.');
    expect(text).not.toMatch(/kompatibel mit (allen|jedem)|garantiert/i);
  });

  it('trennt die Systeme klar von den mechanischen Zylindern', () => {
    const abschnitt = html.slice(html.indexOf('id="systeme"'), html.indexOf('id="beispiel-buero"'));
    expect(abschnitt).toContain('href="/abus-magtec"');
    expect(abschnitt).toContain('href="/bks-pz-88"');
    expect(sichtbar(abschnitt)).toContain('Mechanische Zylinder gehören nicht dazu.');
  });

  it('schreibt ohne Gedankenstrich und ohne Matrix-Bezug', () => {
    const texte = [
      ...SYSTEME.flatMap((s) => [s.name, s.art, s.kurz, s.geoeffnetMit ?? '', s.bauteile ?? '', s.hinweis ?? '']),
      ...ALLE_AUSSAGEN.map((a) => a.text),
      TOR_HINWEIS,
    ];
    expect(texte.filter((t) => /[–—]| - /.test(t))).toEqual([]);
    expect(text).not.toMatch(/matrix/i);
  });
});

describe('Beispiel: Büro mit Haustür, Garage und Räumen (B28-OBJEKT-02)', () => {
  const beispiel = html.slice(html.indexOf('id="beispiel-buero"'), html.indexOf('id="mechanisch-oder-elektronisch"'));
  const t = sichtbar(beispiel);

  it('zeigt Türliste, Berechtigungsschema und den Ablauf bei Transponderverlust in dieser Reihenfolge', () => {
    expect(beispiel.length).toBeGreaterThan(0);
    const schritte = ['Türen festlegen', 'Berechtigungen vergeben', 'Ein Transponder geht verloren'].map((s) => t.indexOf(s));
    expect(schritte.every((i) => i > -1)).toBe(true);
    expect([...schritte].sort((a, b) => a - b)).toEqual(schritte);
    // Zwei getrennte Wandleser für die beiden Garagentore.
    expect(t).toContain('Garage, Tor 1');
    expect(t).toContain('Garage, Tor 2');
    expect(t).toContain('Zweiter, getrennter Wandleser');
    // Schema als Tabelle mit Beschriftung und darunter als Liste je Gruppe.
    expect(beispiel).toContain('<caption class="sr-only">Beispiel Büro: welche Gruppe welche Tür öffnet</caption>');
    expect(beispiel).toMatch(/<th scope="row"[^>]*>Außendienst/);
    // Ablauf als Schemazeichnung, kein Foto.
    expect(beispiel).toContain('<svg');
    expect(t).toContain('Getauscht wird kein Zylinder.');
  });

  it('verspricht beim Garagentor nichts: Anbindung an den Torantrieb und Komponenten im Einzelfall', () => {
    expect(t).toContain('Die Anbindung an den Torantrieb und die nötigen Komponenten prüfen wir im Einzelfall.');
    expect(t).toContain(TOR_HINWEIS);
  });

  it('führt mit vorbelegter Objektart Büro in die Projektanfrage', () => {
    expect(beispiel).toMatch(/href="\/elektronische-zutrittsloesungen\/konfigurator\?objekt=buero"[^>]*>[\s\S]*?Kostenlos anfragen/);
  });
});

describe('Objektseiten auf der Hauptseite (B28-OBJEKT-02)', () => {
  it('zeigt die vier Objektseiten früh, vor den Bausteinen, je mit Anfrage und vorbelegter Objektart', () => {
    expect(ZUTRITT_OBJEKTE.map((o) => o.name)).toEqual(['Hotels', 'Klinik und Pflege', 'Behörden und Verwaltung', 'Gewerbe und größere Betriebe']);
    expect(html.indexOf('Lösungen nach Objekt')).toBeGreaterThan(-1);
    expect(html.indexOf('Lösungen nach Objekt')).toBeLessThan(html.indexOf('Elf Bausteine'));
    for (const objekt of ZUTRITT_OBJEKTE) {
      expect(html, objekt.slug).toContain(`href="${objekt.href}"`);
      expect(html, objekt.slug).toContain(`href="/elektronische-zutrittsloesungen/konfigurator?objekt=${objekt.objekt}"`);
    }
  });

  it('ordnet die Abschnitte fortlaufend: Bausteine, Systeme, Beispiel, Entscheidungshilfe, Ablauf, Fragen, Weiterlesen', () => {
    const titel = ['Elf Bausteine', 'Elektronische Systeme im Überblick', 'Büro mit Haustür, Garage und mehreren Räumen', 'Mechanisch, elektronisch oder beides', 'Vom Bedarf zum Angebot', 'Häufige Fragen zu elektronischen Zutrittslösungen', 'Passende Bereiche'];
    // Sektionsköpfe ohne Nummer (Dokument 07, Abschnitt 17): Die H2 der Seite folgen genau in dieser Reihenfolge aufeinander.
    const h2 = [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').trim());
    const start = h2.findIndex((t) => t.startsWith(titel[0]));
    expect(start, h2.join(' | ')).toBeGreaterThanOrEqual(0);
    titel.forEach((t, index) => expect(h2[start + index], t).toMatch(new RegExp(`^${t}`)));
  });

  it('Strukturdaten: jede Frage der FAQ steht sichtbar auf der Seite', () => {
    const daten = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]) as { '@graph'?: Array<Record<string, unknown>> });
    const faq = daten.flatMap((d) => d['@graph'] ?? []).find((t) => t['@type'] === 'FAQPage') as { mainEntity: Array<{ name: string; acceptedAnswer: { text: string } }> };
    expect(faq.mainEntity.map((q) => q.name)).toEqual(expect.arrayContaining(['Kann ein Garagentor über einen Wandleser geöffnet werden?']));
    for (const frage of faq.mainEntity) expect(text).toContain(frage.name);
    const garage = faq.mainEntity.find((q) => q.name.startsWith('Kann ein Garagentor'))!;
    expect(garage.acceptedAnswer.text).toContain(TOR_HINWEIS);
  });
});

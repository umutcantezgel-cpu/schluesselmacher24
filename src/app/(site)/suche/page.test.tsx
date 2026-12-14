import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { defaults } from '@/lib/data/defaults';
import { formatCents } from '@/lib/format';

/* Ergebnisseite „/suche“ (Paket S1; Paket P8, A-110): Treffer gruppiert, Produkte zuerst, Leerzustand mit Anruf und
 * Kontakt, noindex. Erfundene Musterdaten (G4). */

// Telefonnummer für den Leerzustand; leer heißt: Platzhalter aus den Standarddaten, also kein Anruf-Knopf.
const steuer = vi.hoisted(() => ({ telefon: undefined as string | undefined, ohneBeispiele: false }));

vi.mock('@/lib/data', async () => {
  const { defaults: d } = await import('@/lib/data/defaults');
  return {
    getRubriken: async () => d.rubriken(),
    getKategorien: async () => d.kategorien(),
    getCodeLines: async () => d.codeLines(),
    getGuides: async () => d.guides(),
    getCollection: async () =>
      steuer.ohneBeispiele ? d.standardArticles().map((a) => ({ ...a, example: false })) : d.standardArticles(),
    getVehicleMakes: async () => d.vehicleMakes(),
    // Bestand aus den Standarddaten und ein erfundenes Kraftrad (G4).
    getFahrzeugkatalog: async () => [
      ...d.fahrzeugkatalog(),
      {
        id: 'kraftrad-musterrad-mr-500',
        klasse: 'kraftrad',
        marke: 'Musterrad',
        reihe: 'MR 500',
        quelle: 'Test',
        klonbar: 'unbekannt',
        gehaeuse: 'unbekannt',
        leistungen: [],
        sichtbar: true,
      },
    ],
    getSettings: async () => {
      const einstellungen = d.settings();
      return steuer.telefon ? { ...einstellungen, company: { ...einstellungen.company, phone: steuer.telefon } } : einstellungen;
    },
  };
});

const { default: Seite, metadata } = await import('./page');

async function seite(q?: string | string[]): Promise<string> {
  const jsx = await Seite({ searchParams: Promise.resolve({ q }) });
  return renderToStaticMarkup(jsx);
}

describe('Ergebnisseite /suche', () => {
  it('ist für Suchmaschinen gesperrt', () => {
    expect(metadata.title).toBe('Suche');
    expect(metadata.robots).toMatchObject({ index: false });
  });

  it('zeigt einen Hinweis ohne Begriff', async () => {
    const html = await seite();
    expect(html).toContain('<h1');
    expect(html).toContain('Geben Sie oben einen Begriff ein.');
    expect(html).not.toContain('Treffer für');
  });

  it('zeigt Treffer gruppiert mit Links', async () => {
    const rubrik = defaults.rubriken().find((r) => r.status === 'live')!;
    const html = await seite(rubrik.name);
    expect(html).toContain('Treffer für');
    expect(html).toContain(`href="${rubrik.ziel}"`);
    expect(html).toContain('>Leistungen<');
  });

  it('nimmt den ersten Wert, wenn q mehrfach vorkommt', async () => {
    const rubrik = defaults.rubriken().find((r) => r.status === 'live')!;
    const html = await seite([rubrik.name, 'egal']);
    expect(html).toContain(`href="${rubrik.ziel}"`);
  });

  it('zeigt bei keinem Treffer den Leerzustand mit Link zu Kontakt', async () => {
    const html = await seite('Fahrradschloss');
    expect(html).toContain('haben wir keine Seite gefunden');
    expect(html).toContain('href="/service-und-termin/kontakt"');
    expect(html).toContain('>Kontakt<');
    expect(html).not.toMatch(/\d{3,}[\s/-]\d{3,}/);
  });

  it('bietet ohne Treffer den KI-Berater mit dem Begriff als Frage an (A-141)', async () => {
    const html = await seite('Quxelbar & Co');
    expect(html).toContain('haben wir keine Seite gefunden');
    // Im Fragment, nicht in der Abfrage: die Frage geht nicht an den Server (A-141, Gegenprüfung).
    expect(html).toContain(`href="/ki-berater#frage=${encodeURIComponent('Quxelbar & Co').replace(/&/g, '&amp;')}"`);
    expect(html).not.toContain('/ki-berater?frage=');
    expect(html).toContain('>KI-Berater fragen<');
  });

  it('zeigt Fahrzeuge: Modellseite und Reihen aus dem Katalog mit ihrem Ziel (FZ-28)', async () => {
    const golf = await seite('Golf');
    expect(golf).toContain('>Fahrzeuge<');
    expect(golf).toContain('href="/autoschluessel/marken/volkswagen/golf"');
    // Seite und Katalogreihe führen zum selben Ziel; es steht nur einmal da.
    expect(golf.split('href="/autoschluessel/marken/volkswagen/golf"')).toHaveLength(2);

    const rad = await seite('Musterrad MR 500');
    expect(rad).toContain('href="/motorradschluessel/anfrage?reihe=kraftrad-musterrad-mr-500"');
    expect(rad).toContain('Motorrad oder Roller, Anfrage');
  });

  it('bietet das Suchformular oben an', async () => {
    const html = await seite();
    expect(html).toContain('role="search"');
    expect(html).toContain('action="/suche"');
  });

  it('zeigt das Suchformular auch am Telefon, wo der Kopf auf /suche keine eigene Suchzeile hat (A-177)', async () => {
    const html = await seite();
    const start = html.indexOf('class="shell');
    const ende = html.indexOf('>', html.indexOf('role="search"')) + 1;
    expect(start).toBeGreaterThan(-1);
    const bisFormular = html.slice(start, ende);
    expect(bisFormular).toContain('<form');
    // Weder ganz noch unter 768 px ausgeblendet
    expect(bisFormular).not.toMatch(/class="[^"]*(?<![\w:-])(?:max-(?:sm|md):)?hidden(?![\w-])/);
  });

  it('zeigt Anrufen mit tel-Link, wenn eine Telefonnummer gepflegt ist', async () => {
    steuer.telefon = '0641 000 0000';
    try {
      const html = await seite('Fahrradschloss');
      expect(html).toContain('href="tel:+496410000000"');
      expect(html).toContain('>Anrufen<');
      expect(html).toContain('>Kontakt<');
    } finally {
      steuer.telefon = undefined;
    }
  });

  it('lässt Anrufen weg, solange die Telefonnummer ein Platzhalter ist', async () => {
    const html = await seite('Fahrradschloss');
    expect(html).not.toContain('>Anrufen<');
    expect(html).not.toContain('href="tel:');
  });

  it('zeigt Produkte mit Artikel als Kaufkarte, mit Typ-Label bei Leistungen', async () => {
    steuer.ohneBeispiele = true;
    try {
      const artikel = defaults.standardArticles()[0];
      const html = await seite(artikel.name);
      expect(html).toContain('>Produkte<');
      expect(html).toContain(`href="/artikel/${artikel.slug}"`);
      // Kaufkarte im Raster, nicht als Listenzeile (Gegenprüfung P8): Karte mit Preis und Pflichtzusatz (R9).
      const raster = /<ul class="[^"]*\bgrid\b[^"]*md:grid-cols-2[^"]*xl:grid-cols-4[^"]*">([\s\S]*?)<\/ul>/.exec(html)?.[1] ?? '';
      const karte = [...raster.matchAll(/<article[\s\S]*?<\/article>/g)]
        .map((m) => m[0])
        .find((k) => k.includes(`href="/artikel/${artikel.slug}"`));
      expect(karte).toBeDefined();
      const text = (karte ?? '').replace(/<[^>]+>/g, '').replace(/&nbsp;|\u00a0|\u202f/g, ' ');
      expect(text).toContain(formatCents(artikel.priceCents).replace(/\u00a0|\u202f/g, ' '));
      expect(text).toContain('inkl. 19 % USt., zzgl.');
      const listen = [...html.matchAll(/<ul class="divide-y[^"]*">([\s\S]*?)<\/ul>/g)].map((m) => m[1]).join('');
      expect(listen).not.toContain(`href="/artikel/${artikel.slug}"`);
      const rubrik = defaults.rubriken().find((r) => r.status === 'live')!;
      expect(await seite(rubrik.name)).toContain('>Leistung</span>');
    } finally {
      steuer.ohneBeispiele = false;
    }
  });

  it('nennt die Trefferzahl oben', async () => {
    steuer.ohneBeispiele = true;
    try {
      const artikel = defaults.standardArticles()[0];
      const html = await seite(artikel.name);
      expect(html).toMatch(/\d+ Treffer für „/);
    } finally {
      steuer.ohneBeispiele = false;
    }
  });

  it('zeigt den Suchbegriff im Feld der Ergebnisseite (A-111)', async () => {
    const html = await seite('Golf');
    expect(html).toContain('value="Golf"');
    const leer = await seite();
    expect(leer).toContain('value=""');
  });

  it('zeigt bei einem Schlüsselcode den Code-Vorschlag unter den Produkten (A-111, zu LG18-S4)', async () => {
    const html = await seite('C214');
    expect(html).not.toContain('haben wir keine Seite gefunden');
    expect(html).toContain('>Produkte<');
    expect(html).toContain('href="/schluessel-nach-code?code=C214#codelinien"');
    expect(html).toContain('Schlüssel nach Code: C214');
    // Wörter ohne Ziffern sind kein Code: der Leerzustand bleibt.
    expect(await seite('Fahrradschloss')).toContain('haben wir keine Seite gefunden');
  });

  it('zeigt neben dem Code-Vorschlag den Weg zu Anruf und Kontakt, wenn sonst nichts passt (A-135)', async () => {
    steuer.telefon = '0641 000 0000';
    try {
      for (const begriff of ['Notdienst 24', 'C214']) {
        const html = await seite(begriff);
        expect(html).toContain(`Schlüssel nach Code: ${begriff}`);
        expect(html).toContain(`Außer dem Vorschlag oben haben wir zu „${begriff}“ keine Seite gefunden.`);
        expect(html).toContain('href="tel:+496410000000"');
        expect(html).toContain('href="/service-und-termin/kontakt"');
      }
    } finally {
      steuer.telefon = undefined;
    }
  });

  it('zeigt den Weg zu Anruf und Kontakt nicht, wenn es außer dem Code-Vorschlag Treffer gibt (A-135)', async () => {
    // „Golf 4“ sieht wie ein Code aus, findet aber auch den Golf in den Fahrzeugen.
    const html = await seite('Golf 4');
    expect(html).toContain('Schlüssel nach Code: Golf 4');
    expect(html).toContain('>Fahrzeuge<');
    expect(html).not.toContain('keine Seite gefunden');
  });

  it('zeigt Beispiel-Artikel nie als Treffer', async () => {
    const artikel = defaults.standardArticles()[0];
    const html = await seite(artikel.name);
    expect(html).not.toContain(`href="/artikel/${artikel.slug}"`);
    expect(html).toContain('haben wir keine Seite gefunden');
  });
});

import type { Payload } from 'payload';
import { describe, expect, it, vi } from 'vitest';

import { Produkte } from '../payload/collections/Produkte';
import { Seiten } from '../payload/collections/Seiten';
import { Einstellungen } from '../payload/globals/Einstellungen';
import { einstellungenZuPayload } from './data/payload-mapping';
import {
  GEPRUEFTE_GLOBALS,
  GEPRUEFTE_SAMMLUNGEN,
  KONTAKT_AUSNAHMEN,
  NICHT_GEPRUEFT,
  dokumentTexte,
  feldAnzeige,
  feldBeschriftungen,
  gueltigeKontakte,
  inhaltsTexte,
  kontaktFunde,
  kontaktTreffer,
  telefonZiffern,
  type InhaltsText,
} from './livegang-pruefung';
import type { Settings } from './types';

/*
 * Kontaktdaten in den Inhalten der Datenbank (FA-27-17). Alle Kontaktangaben hier sind erfunden: Rufnummern
 * aus dem Bereich, den die Bundesnetzagentur für Film und Fernsehen freihält (030 23125 …), Mailadressen auf
 * der Prüfdomain .test. Die eigenen Angaben kommen aus content/settings.json, nicht aus dem Test.
 * Gleichstand der Muster mit dem Prüfwerkzeug: livegang-kontakte-werkzeug.test.ts.
 */

const settingsJson = (await import('../../content/settings.json')).default as unknown as Settings;
const einstellungen = einstellungenZuPayload(settingsJson);
const gueltig = gueltigeKontakte(einstellungen);
const firma = settingsJson.company;

const text = (wert: string, feld = 'Einleitung'): InhaltsText => ({
  quelle: 'Seitentexte',
  eintrag: '„Testseite“ (ID 1)',
  feld,
  adresse: '/admin/collections/seiten/1',
  text: wert,
});
const funde = (wert: string) => kontaktFunde([text(wert)], gueltig);
const pruefungen = (wert: string) => kontaktTreffer(wert, gueltig).map((treffer) => treffer.pruefung);

describe('kontaktFunde: Muster wie im Prüfwerkzeug, je Treffer und knapp kein Treffer', () => {
  it('Platzhalter und Entwurfsreste', () => {
    for (const wert of ['[Ort]', 'Bitte [Name, Ort] eintragen', 'TODO', 'XXX', 'Lorem ipsum dolor', 'Max Mustermann', 'Erika Mustermann',
      'Musterstraße', 'Musterweg', 'siehe example.org', 'example.com', 'Platzhalter', 'Firmendaten sind noch Platzhalter']) {
      expect(pruefungen(wert), wert).toContain('platzhalter');
    }
    for (const wert of ['Serie [2]', 'Zeichen [A-Z]', '[Kontakt](/kontakt)', 'Todo-Liste', 'Lorem', 'Max Muster', 'example.de', 'Schlüsselhalter']) {
      expect(pruefungen(wert), wert).toEqual([]);
    }
  });

  it('Ersetzte Angaben: frühere Anschrift, Zeiten und Bezeichnungen', () => {
    for (const wert of ['Gloelstraße 4', 'Gloelstrasse', 'Langgasse 70', '09:00 bis 13:00', '9 bis 13 Uhr', 'Mo–Fr 9–13 Uhr',
      '14:00 – 17:00 Uhr', 'Unsere Öffnungszeiten', 'Schlüssel nach Foto']) {
      expect(pruefungen(wert), wert).toContain('alt');
    }
    for (const wert of ['Langgasse 701', '9 bis 18 Uhr', '19 bis 13 Uhr', 'Terminzeiten', 'nach Fotos', 'nach Vorlage']) {
      expect(pruefungen(wert), wert).toEqual([]);
    }
  });

  it('Erreichbarkeit nicht im Wortlaut des Inhabers (FA-23, R9)', () => {
    for (const wert of ['24 Stunden geöffnet', '24h geöffnet', 'Wir haben rund um die Uhr geöffnet', 'durchgehend geöffnet']) {
      expect(pruefungen(wert), wert).toContain('erreichbarkeit');
    }
    for (const wert of ['Notdienst rund um die Uhr', '124 Stunden geöffnet', 'innerhalb von 24 Stunden', 'Montag geöffnet']) {
      expect(pruefungen(wert), wert).not.toContain('erreichbarkeit');
    }
  });

  it('Test- und Beispielnamen', () => {
    for (const wert of ['Demo', 'Demoversion', 'Testwerk', 'Musterbau', 'Testhersteller', 'Zwischensumme (Beispiel)']) {
      expect(pruefungen(wert), wert).toEqual(['demo']);
    }
    for (const wert of ['Demontage', 'Demografie', 'Demonstration', 'Beispiel', 'Werkstatttest']) {
      expect(pruefungen(wert), wert).toEqual([]);
    }
  });

  it('Mailadressen außerhalb der eigenen Domain', () => {
    expect(pruefungen('Schreiben Sie an team@beispiel.test')).toEqual(['mail']);
    expect(pruefungen('info@schluesselmacher24.de.beispiel.test')).toEqual(['mail']);
    expect(pruefungen('info@xschluesselmacher24.de')).toEqual(['mail']);
    expect(pruefungen('Schreiben Sie an info@schluesselmacher24.de')).toEqual([]);
    expect(pruefungen('INFO@Schluesselmacher24.DE')).toEqual([]);
  });

  it('Telefonnummern, die nicht in den Einstellungen stehen', () => {
    for (const wert of ['Rufen Sie 030 23125 123 an', '+49 30 23125 456', '0049 30 23125 789', '+49 (0) 30 23125 321',
      'tel:+493023125111', '030/23125-222', 'Wien: +43 1 2345678']) {
      expect(pruefungen(wert), wert).toEqual(['telefon']);
    }
    // Zu kurz für eine Rufnummer (Inland unter zehn, Ausland unter acht Ziffern) oder ohne Vorwahl.
    for (const wert of ['030 2312', '030 231 25', '+43 1 2345', 'Artikel 4030231251234', 'PLZ 35576']) {
      expect(pruefungen(wert), wert).toEqual([]);
    }
  });

  it('Anschriften, die nicht in den Einstellungen stehen', () => {
    expect(pruefungen('Beispielweg 7, 12345 Testhausen')).toEqual(['anschrift']);
    expect(pruefungen('Am Prüfplatz 3 in 12345 Testhausen')).toEqual(['anschrift']);
    // Eigene Straße und Hausnummer mit fremder Postleitzahl: Fund.
    expect(pruefungen(`${firma.street}, 99999 Testhausen`)).toEqual(['anschrift']);
    // Ohne Postleitzahl ist es keine Anschrift im Sinne der Prüfung.
    expect(pruefungen('Beispielweg 7')).toEqual([]);
  });
});

describe('kontaktFunde: eigene Angaben sind kein Fund', () => {
  it('eigene Nummer in jeder Schreibweise', () => {
    const ziffern = telefonZiffern(firma.phone);
    expect(ziffern.length).toBeGreaterThanOrEqual(10);
    for (const wert of [firma.phone, `+49 ${ziffern.slice(1)}`, `0049 ${ziffern.slice(1)}`, `+49 (0) ${ziffern.slice(1)}`,
      `tel:+49${ziffern.slice(1)}`, `Rufen Sie uns an: ${firma.phone} – 24 Stunden erreichbar`]) {
      expect(funde(wert), wert).toEqual([]);
    }
  });

  it('eigene Domain, eigene Anschrift und die Anschrift der Kammer aus den Einstellungen', () => {
    expect(funde(`Mail an ${firma.email}`)).toEqual([]);
    expect(funde(`Besuchen Sie uns: ${firma.street}, ${firma.postalCode} ${firma.city}`)).toEqual([]);
    expect(funde(`Zuständig: ${firma.chamber}`)).toEqual([]);
  });

  it('gueltigeKontakte liest Nummern und Anschriften aus allen Texten der Einstellungen, dazu Firma und Standort', () => {
    expect(gueltig.telefon.has(telefonZiffern(firma.phone))).toBe(true);
    const mitStandort = gueltigeKontakte({
      firma: { telefon: 'Tel. 030 23125 500', strasse: 'Prüfweg 1', plz: '12345', ort: 'Testhausen', standort: { strasse: 'Werkstattring 2', plz: '12346', ort: 'Testdorf' } },
      erreichbarkeit: { zeilen: 'Notdienst 030 23125 501' },
    });
    const pruefe = (wert: string) => kontaktFunde([text(wert)], mitStandort);
    expect(pruefe('030 23125 500 oder 030 23125 501')).toEqual([]);
    expect(pruefe('Prüfweg 1, 12345 Testhausen und Werkstattring 2, 12346 Testdorf')).toEqual([]);
    expect(pruefe('030 23125 502')).toHaveLength(1);
    expect(gueltigeKontakte(null)).toEqual({ telefon: new Set(), anschriften: new Set() });
  });
});

describe('kontaktFunde: Meldung', () => {
  it('nennt Sammlung, Eintrag, Feld, Fundstück, Auszug und Pfad im Admin', () => {
    const [fund, ...rest] = funde('Bei Fragen erreichen Sie unser Team unter 030 23125 123 werktags gern.');
    expect(rest).toEqual([]);
    expect(fund.ort).toBe('Seitentexte › „Testseite“ (ID 1) › Einleitung');
    expect(fund.hinweis).toBe(
      'Telefonnummer, die nicht in den Einstellungen steht: „030 23125 123“ · '
      + 'Auszug: „…rreichen Sie unser Team unter 030 23125 123 werktags gern.“ · im Admin: /admin/collections/seiten/1',
    );
  });

  it('zählt einen Treffer in einem Treffer derselben Prüfung nicht doppelt, verschiedene Prüfungen schon', () => {
    expect(funde('[Platzhalter: Telefonnummer]')).toHaveLength(1);
    expect(funde('Firmendaten sind noch Platzhalter')).toHaveLength(1);
    const zwei = funde('Langgasse 70, 12345 Testhausen');
    expect(zwei.map((f) => f.hinweis.split(':')[0])).toEqual(['Anschrift, die nicht in den Einstellungen steht', 'Ersetzte Angabe (frühere Anschrift, Zeit oder Bezeichnung)']);
  });

  it('meldet je Text und Treffer, Globals ohne Eintrag', () => {
    const liste = kontaktFunde(
      [text('team@beispiel.test'), { quelle: 'Einstellungen', feld: 'Firma › Kammer', text: 'Testwerk und 030 23125 123' }],
      gueltig,
    );
    expect(liste.map((f) => f.ort)).toEqual(['Seitentexte › „Testseite“ (ID 1) › Einleitung', 'Einstellungen › Firma › Kammer', 'Einstellungen › Firma › Kammer']);
    expect(liste[2].hinweis).not.toContain('im Admin');
  });
});

describe('Erlaubte Fremdangaben (aus dem Prüfwerkzeug übernommen)', () => {
  it('jede Ausnahme hat einen Grund und unten einen Test', () => {
    expect(KONTAKT_AUSNAHMEN.map((a) => a.kennung).sort()).toEqual(['amtlicher-schluessel', 'aufsichtsbehoerde', 'beispiel-eintrag', 'dateiname']);
    for (const ausnahme of KONTAKT_AUSNAHMEN) expect(ausnahme.grund.length).toBeGreaterThan(40);
  });

  it('aufsichtsbehoerde: die Anschrift der Datenschutz-Aufsicht ist kein Fund, eine andere Hausnummer schon', () => {
    expect(pruefungen('Gustav-Stresemann-Ring 1, 65189 Wiesbaden')).toEqual(['anschrift']);
    expect(funde('Aufsicht: Gustav-Stresemann-Ring 1, 65189 Wiesbaden')).toEqual([]);
    expect(funde('Aufsicht: Gustav-Stresemann-Ring 1 65189 Wiesbaden')).toEqual([]);
    expect(funde('Gustav-Stresemann-Ring 2, 65189 Wiesbaden')).toHaveLength(1);
  });

  it('dateiname: ein @ vor einer Dateiendung ist keine Mailadresse', () => {
    expect(funde('logo@2x.png und foto@3x.webp')).toEqual([]);
    expect(pruefungen('logo@2x.beispiel')).toEqual(['mail']);
  });

  it('amtlicher-schluessel: Ziffern in einem Feld auf „schluessel“ bleiben draußen, sonst nicht', () => {
    expect(dokumentTexte({ regionalschluessel: '065320099099', gemeindeschluessel: '06532099' })).toEqual([]);
    expect(dokumentTexte({ regionalschluessel: 'Tel. 030 23125 123' })).toEqual([{ pfad: ['regionalschluessel'], text: 'Tel. 030 23125 123' }]);
    const sonst = dokumentTexte({ text: '065320099099' });
    expect(sonst).toEqual([{ pfad: ['text'], text: '065320099099' }]);
    expect(kontaktFunde(sonst.map((t) => text(t.text)), gueltig)).toHaveLength(1);
  });

  it('beispiel-eintrag: Einträge mit Haken „Beispiel“ liest die Prüfung nicht (siehe inhaltsTexte unten)', async () => {
    const texte = await inhaltsTexte(attrappe());
    expect(texte.some((t) => t.eintrag?.includes('ID 41'))).toBe(false);
    expect(texte.some((t) => t.eintrag?.includes('ID 42'))).toBe(true);
  });
});

describe('dokumentTexte: Zeichenketten und Rich Text, ohne technische Felder', () => {
  it('übergeht Kennungen, Zeitstempel, Status, Dateiangaben, Rollen, die Steuernummer und die interne Freigabenotiz', () => {
    const dokument = {
      id: 7,
      kennung: 'team@beispiel.test',
      slug: 'example-org',
      _status: 'published',
      createdAt: '2026-11-28T10:00:00.000Z',
      updatedAt: '2026-11-28T10:00:00.000Z',
      datum: '2026-11-28T00:00:00.000Z',
      url: 'https://example.org/bild.png',
      filename: 'example.png',
      rollen: ['inhaber'],
      firma: { steuernummer: '030 23125 123', telefon: '030 23125 124' },
      logoFreigabe: { freigabeNotiz: 'Zustimmung per Mail von marketing@hersteller.test' },
      aktiv: true,
      preis: 12.5,
      bild: 3,
      intro: 'Text',
      leer: '  ',
    };
    expect(dokumentTexte(dokument)).toEqual([
      { pfad: ['firma', 'telefon'], text: '030 23125 124' },
      { pfad: ['intro'], text: 'Text' },
    ]);
  });

  it('liest Zeilen von Listen mit ihrer Nummer', () => {
    expect(dokumentTexte({ faq: [{ frage: 'A?', antwort: 'B.' }, { frage: 'C?', antwort: 'D.' }] }).map((t) => t.pfad)).toEqual([
      ['faq', 0, 'frage'], ['faq', 0, 'antwort'], ['faq', 1, 'frage'], ['faq', 1, 'antwort'],
    ]);
  });

  it('setzt Rich Text zu Zeilen zusammen und liest Verweisziele eigens', () => {
    const richText = {
      root: {
        type: 'root',
        children: [
          { type: 'heading', tag: 'h2', children: [{ type: 'text', text: 'Kontakt' }] },
          { type: 'paragraph', children: [{ type: 'text', text: 'Rufen Sie ' }, { type: 'text', text: '030 23125', format: 1 }, { type: 'text', text: ' 123 an.' }] },
          { type: 'paragraph', children: [{ type: 'link', fields: { url: 'mailto:team@beispiel.test', linkType: 'custom' }, children: [{ type: 'text', text: 'Schreiben Sie uns' }] }] },
          { type: 'list', children: [{ type: 'listitem', children: [{ type: 'text', text: 'Punkt eins' }] }, { type: 'listitem', children: [{ type: 'text', text: 'Punkt zwei' }] }] },
        ],
      },
    };
    const texte = dokumentTexte({ rechtstexte: { datenschutz: richText } });
    expect(texte).toEqual([
      { pfad: ['rechtstexte', 'datenschutz'], text: 'Kontakt\nRufen Sie 030 23125 123 an.\nSchreiben Sie uns\nPunkt eins\nPunkt zwei' },
      { pfad: ['rechtstexte', 'datenschutz'], text: 'mailto:team@beispiel.test', verweis: true },
    ]);
    // Die über drei Textstücke verteilte Nummer wird gefunden, die Mailadresse im Verweisziel auch.
    expect(kontaktFunde(texte.map((t) => text(t.text)), gueltig).map((f) => f.hinweis.split(':')[0])).toEqual([
      'Telefonnummer, die nicht in den Einstellungen steht',
      'Mailadresse außerhalb der eigenen Domain',
    ]);
  });
});

describe('Feld für die Meldung', () => {
  it('zeigt die Beschriftungen aus dem Admin, Zeilen ab 1', () => {
    const seiten = feldBeschriftungen(Seiten.fields);
    expect(feldAnzeige(['faq', 0, 'antwort'], seiten)).toBe('Häufige Fragen › Nr. 1 › Antwort');
    expect(feldAnzeige(['seo', 'beschreibung'], seiten)).toBe('Suchmaschinen › Beschreibung');
    expect(feldAnzeige(['intro'], seiten)).toBe('Einleitung');
    expect(feldAnzeige(['unbekannt', 2], seiten)).toBe('unbekannt › Nr. 3');

    const einst = feldBeschriftungen(Einstellungen.fields);
    expect(feldAnzeige(['firma', 'telefon'], einst)).toBe('Firma › Telefon');
    expect(feldAnzeige(['erreichbarkeit', 'zeilen'], einst)).toBe('Erreichbarkeit für Kunden › Weitere Zeilen');
    expect(feldAnzeige(['rechtstexte', 'datenschutz'], einst, true)).toBe('Rechtstexte › Datenschutzerklärung (Verweisziel)');
  });
});

/** Payload-Attrappe mit Seitentexten, Produkten und Einstellungen; die übrigen Sammlungen sind leer. */
function attrappe() {
  const leer = (slug: string) => ({ config: { slug, fields: [], labels: { plural: slug }, admin: {}, versions: false } });
  const collections: Record<string, unknown> = Object.fromEntries(GEPRUEFTE_SAMMLUNGEN.map((slug) => [slug, leer(slug)]));
  collections.seiten = { config: Seiten };
  collections.produkte = { config: Produkte };
  const find = vi.fn(async ({ collection }: { collection: string }) => {
    if (collection === 'seiten') {
      return { docs: [{ id: 7, route: 'test/kontakt', headline: 'Testseite', intro: 'Ruf an: 030 23125 123', faq: [{ frage: 'Mail?', antwort: 'team@beispiel.test' }], _status: 'published' }] };
    }
    if (collection === 'produkte') {
      return { docs: [
        { id: 41, name: 'Beispielartikel', beschreibung: '[Hersteller eintragen], Testwerk', beispiel: true },
        { id: 42, name: 'Echter Artikel', beschreibung: 'Passt in jede Tür.', beispiel: false },
      ] };
    }
    return { docs: [] };
  });
  const globals = GEPRUEFTE_GLOBALS.map((slug) => (slug === 'einstellungen' ? Einstellungen : { slug, label: slug, fields: [] }));
  const findGlobal = vi.fn(async ({ slug }: { slug: string }) => (slug === 'einstellungen' ? einstellungen : {}));
  return { config: { routes: { admin: '/admin' }, globals }, collections, find, findGlobal } as unknown as Payload & { find: typeof find };
}

describe('inhaltsTexte', () => {
  it('liest Veröffentlichtes, nennt Sammlung, Eintrag, Feld und Pfad im Admin', async () => {
    const payload = attrappe();
    const texte = await inhaltsTexte(payload);
    expect(texte).toEqual(expect.arrayContaining([
      { quelle: 'Seitentexte', eintrag: '„Testseite“ (ID 7)', feld: 'Einleitung', adresse: '/admin/collections/seiten/7', text: 'Ruf an: 030 23125 123' },
      { quelle: 'Seitentexte', eintrag: '„Testseite“ (ID 7)', feld: 'Häufige Fragen › Nr. 1 › Antwort', adresse: '/admin/collections/seiten/7', text: 'team@beispiel.test' },
      expect.objectContaining({ quelle: 'Einstellungen', feld: 'Firma › Telefon', adresse: '/admin/globals/einstellungen', text: firma.phone }),
    ]));
    // Sammlungen mit Entwürfen: nur Veröffentlichtes; ohne Entwürfe: alles.
    expect(payload.find).toHaveBeenCalledWith(expect.objectContaining({ collection: 'seiten', where: { _status: { equals: 'published' } }, depth: 0, pagination: false }));
    expect(payload.find).toHaveBeenCalledWith(expect.not.objectContaining({ where: expect.anything() }));
    // Steuernummer und technische Felder stehen nicht in den Texten.
    expect(texte.some((t) => t.feld.includes('Steuernummer') || t.feld.includes('steuernummer'))).toBe(false);
    expect(texte.some((t) => t.text === 'published' || t.text === 'test/kontakt' || /^\d{4}-\d{2}-\d{2}T/.test(t.text))).toBe(false);
    // Die eigenen Angaben der Einstellungen sind kein Fund, die Testkontakte der Seite schon.
    const liste = kontaktFunde(texte, gueltigeKontakte(einstellungen));
    expect(liste.map((f) => f.ort)).toEqual(['Seitentexte › „Testseite“ (ID 7) › Einleitung', 'Seitentexte › „Testseite“ (ID 7) › Häufige Fragen › Nr. 1 › Antwort']);
  });

  it('ordnet die Listen ohne Überschneidung zu (die Vollständigkeit gegen die Konfiguration prüft der Datenbanktest)', () => {
    const alle = [...GEPRUEFTE_SAMMLUNGEN, ...GEPRUEFTE_GLOBALS, ...Object.keys(NICHT_GEPRUEFT)];
    expect(new Set(alle).size).toBe(alle.length);
    for (const grund of Object.values(NICHT_GEPRUEFT)) expect(grund.length).toBeGreaterThan(10);
  });
});

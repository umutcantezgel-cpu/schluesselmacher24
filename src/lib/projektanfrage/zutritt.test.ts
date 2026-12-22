import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { VorgangsAnlage } from '@/lib/data';
import { defaults } from '@/lib/data/defaults';
import { betriebNeuerVorgang } from '@/lib/mail/vorlagen/betrieb-neuer-vorgang';
import { kundeEingang } from '@/lib/mail/vorlagen/kunde-eingang';
import type { Blatt } from '@/lib/pdf/blatt';
import { erzeugePdf } from '@/lib/pdf/erzeuge-pdf';
import { vorgangsblattInhalt } from '@/lib/pdf/vorgangsblatt';
import { buildReference } from '@/lib/reference';
import type { BusinessRecord } from '@/lib/types';

import {
  FREIE_ANGABEN_HINWEIS,
  INITIAL,
  ZUTRITT_QUELLE,
  buildAnswerSummary,
  buildContactSummary,
  buildPayload,
  toggleMulti,
  validate,
  type ZutrittData,
} from './zutritt';
import { ZUTRITT_EINGABE as EINGABE, ZUTRITT_UPLOADS as UPLOADS, zutrittKontakt as kontakt } from '@/test/projektanfrage-eingaben';

/*
 * Paket B28-OBJEKT-01, elektronische Zutrittslösung (Briefing S. 13): „Die gesamte Anfrage muss mit allen
 * Auswahlwerten und Anhängen bei uns ankommen. Kein verlorenes Formularfeld.“ Der Test füllt jedes Feld des
 * Konfigurators mit einem eigenen Wert, schickt es wie der Browser über `submitRecord` und prüft Feld für Feld:
 * Vorgangsdaten, PDF-Text des Vorgangsblatts, Kundenmail und Betriebsmail. Freitext und Dateinamen nennt die
 * Kundenmail nur als „übermittelt“; die Betriebsmail trägt sie im angehängten Vorgangsblatt. Erfundene Daten (G4).
 */

const stored: BusinessRecord[] = [];

vi.mock('next/headers', () => ({ headers: async () => new Headers({ 'x-forwarded-for': '203.0.113.10' }) }));

vi.mock('@/lib/data', () => ({
  getSettings: async () => defaults.settings(),
  getCollection: async (name: keyof typeof defaults) => defaults[name](),
  vorgangAnlegen: async ({ art, jahr, aufbauen }: VorgangsAnlage) => {
    const nummer = buildReference(art, jahr, stored.length + 1);
    const record: BusinessRecord = { ...aufbauen(nummer), id: String(stored.length + 1), reference: nummer, kind: art };
    stored.unshift(record);
    return record;
  },
  vorgangDateienSetzen: async () => null,
  vorgangAendern: async (id: string, aendern: (r: BusinessRecord) => Partial<BusinessRecord> | null) => {
    const index = stored.findIndex((r) => r.id === id);
    if (index < 0) return null;
    stored[index] = { ...stored[index], ...(aendern(stored[index]) ?? {}) };
    return stored[index];
  },
}));

const { submitRecord: aktion } = await import('@/lib/actions/records');
const { resetRateLimits } = await import('@/lib/server/rate-limit');
const { startSignieren } = await import('@/lib/server/formular-schutz');

const submitRecord = (input: Parameters<typeof aktion>[0]) => aktion({ schutz: { start: startSignieren(Date.now() - 10_000), website: '' }, ...input });

const SITE = 'https://test.example';
const JETZT = new Date('2026-11-28T12:00:00.000Z');




/** Wie der Browser, dazu eine gefälschte Zusammenfassung, die der Server verwerfen muss. */
function eingabe(daten: ZutrittData = EINGABE, teil: Partial<Parameters<typeof aktion>[0]> = {}): Parameters<typeof aktion>[0] {
  return {
    kind: 'projekt',
    area: 'elektronische-zutrittsloesungen',
    process: 'projektkonfigurator',
    contact: kontakt(daten),
    payload: { quelle: ZUTRITT_QUELLE, ...buildPayload(daten) },
    summary: [{ title: 'Preis', rows: [{ label: 'Gesamtpreis', value: '1,00 € gefälscht' }] }],
    uploads: UPLOADS,
    ...teil,
  };
}

function blattText(blatt: Blatt): string {
  return [
    blatt.titel,
    ...blatt.kopf.map((z) => `${z.name}: ${z.wert}`),
    ...blatt.abschnitte.flatMap((a) => [
      a.titel,
      ...(a.zeilen ?? []).map((z) => `${z.name}: ${z.wert}`),
      ...(a.tabelle?.zeilen ?? []).map((zeile) => zeile.join(' · ')),
      a.text ?? '',
    ]),
  ].join('\n');
}

interface Erwartung {
  pdf: string[];
  /** Zeilen in Kunden- und Betriebsmail. */
  mail?: string[];
  /** Freitext: Name unter „übermittelt“, Wert nie in der Kundenmail. */
  frei?: { name: string; wert: string };
  /** Nur in der Kundenmail (Anrede). */
  kunde?: string[];
}

const FELDER: Record<keyof ZutrittData, Erwartung> = {
  objekt: { pdf: ['Art des Objekts: Anderes Gebäude: Testwohnheim Nord'], mail: ['Art des Objekts: Anderes Gebäude'] },
  objektAnders: { pdf: ['Art des Objekts: Anderes Gebäude: Testwohnheim Nord'], frei: { name: 'Beschreibung des Gebäudes', wert: 'Testwohnheim Nord' } },
  gebaeude: { pdf: ['Gebäude: 3'], mail: ['Gebäude: 3'] },
  etagen: { pdf: ['Etagen: 6'], mail: ['Etagen: 6'] },
  tueren: { pdf: ['Anzahl Türen: 16 bis 40 Türen'], mail: ['Anzahl Türen: 16 bis 40 Türen'] },
  nutzer: { pdf: ['Anzahl Nutzer: 51 bis 200 Personen'], mail: ['Anzahl Nutzer: 51 bis 200 Personen'] },
  umfangNotiz: { pdf: ['Ergänzung: Davon zwei Fluchttüren Testnotiz'], frei: { name: 'Ergänzung zum Umfang', wert: 'Fluchttüren Testnotiz' } },
  erweiterung: { pdf: ['Spätere Erweiterung: Ja, weitere Türen und Nutzer'], mail: ['Spätere Erweiterung: Ja, weitere Türen und Nutzer'] },
  erweiterungUmfang: { pdf: ['Ungefährer Zuwachs: etwa neun Testtüren'], frei: { name: 'Ungefährer Zuwachs', wert: 'neun Testtüren' } },
  medien: { pdf: ['Gewünschte Medien: Zutrittskarte, PIN-Code an einer Tastatur'], mail: ['Gewünschte Medien: Zutrittskarte, PIN-Code an einer Tastatur'] },
  loesung: { pdf: ['Gewünschte Bausteine: Wandleser, Verwaltung per Software'], mail: ['Gewünschte Bausteine: Wandleser, Verwaltung per Software'] },
  verwaltung: { pdf: ['Verwaltungsart: Online verwaltet'], mail: ['Verwaltungsart: Online verwaltet'] },
  mitarbeitende: { pdf: ['Mitarbeitende: 42'], mail: ['Mitarbeitende: 42'] },
  gaeste: { pdf: ['Gäste oder Besucher: 120'], mail: ['Gäste oder Besucher: 120'] },
  gruppen: { pdf: ['Gruppen: 5'], mail: ['Gruppen: 5'] },
  berechtigungen: {
    pdf: ['Gewünschte Steuerung: Berechtigungsgruppen, Berechtigungen nach Uhrzeit'],
    mail: ['Gewünschte Steuerung: Berechtigungsgruppen, Berechtigungen nach Uhrzeit'],
  },
  berechtigungenNotiz: {
    pdf: ['Wer öffnet welche Tür und wann: Gäste nur Zimmer und Testsauna'],
    frei: { name: 'Wer öffnet welche Tür und wann', wert: 'Zimmer und Testsauna' },
  },
  standorte: { pdf: ['Verteilung: Mehrere Liegenschaften'], mail: ['Standorte: Mehrere Liegenschaften'] },
  standorteNotiz: { pdf: ['Ergänzung: Zwei Testadressen'], frei: { name: 'Angaben zu den Standorten', wert: 'Zwei Testadressen' } },
  vorhandeneTechnik: { pdf: ['Vorhanden: Mechanische Schließanlage, Leser'], mail: ['Vorhandene Technik: Mechanische Schließanlage, Leser'] },
  bekannteProdukte: { pdf: ['Bekannte Hersteller und Produkte: BKS Testzylinder'], frei: { name: 'Bekannte Hersteller und Produkte', wert: 'BKS Testzylinder' } },
  integration: {
    pdf: ['Vorhandene Mechanik: Ja, vorhandene mechanische Anlage einbinden'],
    mail: ['Vorhandene Mechanik: Ja, vorhandene mechanische Anlage einbinden'],
  },
  integrationNotiz: { pdf: ['Angaben zum Bestand: Sicherungskarte Testbestand'], frei: { name: 'Angaben zum Bestand', wert: 'Sicherungskarte Testbestand' } },
  besondereTueren: {
    pdf: ['Besondere Türen: Garagentor, Tür im Fluchtweg, Technikraum'],
    mail: ['Besondere Türen: Garagentor, Tür im Fluchtweg, Technikraum'],
  },
  tuerenNotiz: { pdf: ['Hinweise zu den Türen: Tor mit Testantrieb'], frei: { name: 'Hinweise zu den Türen', wert: 'Tor mit Testantrieb' } },
  planungsstand: { pdf: ['Planungsstand: Ausschreibung oder Angebotsvergleich'], mail: ['Planungsstand: Ausschreibung oder Angebotsvergleich'] },
  wunschzeitraum: { pdf: ['Gewünschter Zeitraum: In den nächsten Monaten'], mail: ['Gewünschter Zeitraum: In den nächsten Monaten'] },
  wunschtermin: { pdf: ['Gewünschter Termin: Eröffnung am Testtag'], frei: { name: 'Gewünschter Termin', wert: 'Eröffnung am Testtag' } },
  service: { pdf: ['Gewünschte Leistungen: Montage vor Ort, Einweisung vor Ort'], mail: ['Gewünschte Leistungen: Montage vor Ort, Einweisung vor Ort'] },
  serviceNotiz: { pdf: ['Ergänzung: Montage nach Testschluss'], frei: { name: 'Ergänzung zum Ablauf', wert: 'Montage nach Testschluss' } },
  anrede: { pdf: ['Name: Herr Max Mustermann'] },
  vorname: { pdf: ['Name: Herr Max Mustermann'], kunde: ['Guten Tag Max Mustermann,'] },
  nachname: { pdf: ['Name: Herr Max Mustermann'], kunde: ['Guten Tag Max Mustermann,'] },
  firma: { pdf: ['Firma: Testhotel GmbH', 'Name: Herr Max Mustermann · Testhotel GmbH'] },
  email: { pdf: ['E-Mail: max@example.org'] },
  telefon: { pdf: ['Telefon: 0641123456'] },
  strasse: { pdf: ['Anschrift: Teststraße 5, 35390 Gießen', 'Anschrift: Teststraße 5, 35390 Gießen, Deutschland'] },
  plz: { pdf: ['Anschrift: Teststraße 5, 35390 Gießen'] },
  ort: { pdf: ['Anschrift: Teststraße 5, 35390 Gießen'] },
  objektAdresse: { pdf: ['Anschrift des Objekts: Hotelweg 9, 35578 Wetzlar'], frei: { name: 'Anschrift des Objekts', wert: 'Hotelweg 9' } },
  nachricht: { pdf: ['Nachricht: Bitte Rückruf Testnachricht'], frei: { name: 'Nachricht', wert: 'Rückruf Testnachricht' } },
};

beforeEach(() => {
  stored.length = 0;
  resetRateLimits();
});

async function absenden(daten: ZutrittData = EINGABE, teil: Partial<Parameters<typeof aktion>[0]> = {}) {
  const antwort = await submitRecord(eingabe(daten, teil));
  return { antwort, vorgang: stored[0] };
}

describe('Projektanfrage Zutritt: nichts geht verloren (B28-OBJEKT-01)', () => {
  it('erfasst jedes Feld des Konfigurators in der Prüfliste', () => {
    expect(Object.keys(FELDER).sort()).toEqual(Object.keys(INITIAL).sort());
    expect(Object.keys(EINGABE).sort()).toEqual(Object.keys(INITIAL).sort());
  });

  it('Eingabe → Vorgangsdaten → PDF-Text → Kundenmail und Betriebsmail, Feld für Feld', async () => {
    const { antwort, vorgang } = await absenden();
    expect(antwort.ok).toBe(true);
    expect(vorgang.kind).toBe('projekt');
    expect(vorgang.area).toBe('elektronische-zutrittsloesungen');

    for (const feld of Object.keys(FELDER) as Array<keyof ZutrittData>) {
      expect(vorgang.payload[feld], feld).toEqual(EINGABE[feld]);
    }
    expect(vorgang.payload.quelle).toBe(ZUTRITT_QUELLE);
    expect(vorgang.contact).toMatchObject(kontakt(EINGABE));
    expect(vorgang.uploads.map((u) => [u.category, u.fileName])).toEqual(UPLOADS.map((u) => [u.category, u.fileName]));
    // Zusammenfassung vom Server, gleich der im Browser; die gefälschte fällt weg.
    expect(JSON.stringify(vorgang.summary)).not.toContain('gefälscht');
    expect(vorgang.summary).toEqual([
      ...buildAnswerSummary(EINGABE, { grundriss: 1, fotos: 1, dokumente: 1 }),
      buildContactSummary(EINGABE),
    ]);

    const blatt = vorgangsblattInhalt({ vorgang, firma: defaults.settings().company, jetzt: JETZT });
    const pdf = blattText(blatt);
    const kunde = kundeEingang({ vorgang, token: 'x'.repeat(43), onlineZahlung: false, kontext: { site: SITE } });
    const betrieb = betriebNeuerVorgang({ vorgang, adminUrl: `${SITE}/admin/7`, kontext: { site: SITE }, anhang: 'angehaengt' });
    const uebermittelt = kunde.text.split('\n').find((z) => z.startsWith(`${FREIE_ANGABEN_HINWEIS}:`)) ?? '';
    expect(uebermittelt).not.toBe('');
    expect(betrieb.text).toContain(uebermittelt);

    for (const [feld, erwartung] of Object.entries(FELDER) as Array<[keyof ZutrittData, Erwartung]>) {
      for (const zeile of erwartung.pdf) expect(pdf, `${feld} im PDF`).toContain(zeile);
      for (const zeile of erwartung.mail ?? []) {
        expect(kunde.text, `${feld} in der Kundenmail`).toContain(zeile);
        expect(betrieb.text, `${feld} in der Betriebsmail`).toContain(zeile);
      }
      for (const zeile of erwartung.kunde ?? []) expect(kunde.text, `${feld} in der Kundenmail`).toContain(zeile);
      if (erwartung.frei) {
        expect(uebermittelt, `${feld} als übermittelt`).toContain(erwartung.frei.name);
        expect(kunde.text, `${feld} nicht wörtlich in der Kundenmail`).not.toContain(erwartung.frei.wert);
        expect(kunde.html, `${feld} nicht wörtlich in der Kundenmail`).not.toContain(erwartung.frei.wert);
        expect(pdf, `${feld} wörtlich im PDF`).toContain(erwartung.frei.wert);
      }
    }

    // Anhänge: im PDF mit Namen, in den Mails nach Art und Anzahl, nie mit Dateinamen.
    for (const datei of UPLOADS) expect(pdf).toContain(datei.fileName);
    expect(pdf).toContain('Grundriss: 1 Datei');
    expect(pdf).toContain('Fotos von Türen und Bestand: 1 Datei');
    expect(pdf).toContain('Weitere Unterlagen: 1 Datei');
    expect(kunde.text).toContain('Unterlagen: Grundriss (1), Fotos von Türen und Bestand (1), Weitere Unterlagen (1)');
    expect(betrieb.text).toContain('Unterlagen: Grundriss, Objektfoto, Dokument');
    for (const datei of UPLOADS) {
      expect(kunde.text).not.toContain(datei.fileName);
      expect(betrieb.text).not.toContain(datei.fileName);
    }
    expect(kunde.html).not.toMatch(/<script|<img/i);

    const datei = await erzeugePdf(blatt, { komprimieren: false });
    expect(datei.length).toBeGreaterThan(5000);
  });
});

describe('Projektanfrage Zutritt: Prüfung auf dem Server (B28-OBJEKT-01)', () => {
  it('lehnt ein Projekt ohne bekannte Quelle und eine Quelle im falschen Bereich ab', async () => {
    const ohneQuelle = { ...eingabe().payload };
    delete ohneQuelle.quelle;
    expect((await submitRecord(eingabe(EINGABE, { payload: ohneQuelle }))).ok).toBe(false);
    expect((await submitRecord(eingabe(EINGABE, { area: 'schliessanlagen' }))).ok).toBe(false);
    expect((await submitRecord(eingabe(EINGABE, { kind: 'anfrage', process: 'gefuehrte-anfrage' }))).ok).toBe(false);
    expect(stored).toHaveLength(0);
  });

  it('verlangt jede Pflichtangabe des Konfigurators, auch ohne Browser', async () => {
    const fehlerhaft: Array<Partial<ZutrittData>> = [
      { objekt: '' },
      { objekt: 'anderes', objektAnders: '' },
      { tueren: '' },
      { erweiterung: '' },
      { medien: [] },
      { verwaltung: '' },
      { berechtigungen: [] },
      { standorte: '' },
      { vorhandeneTechnik: [] },
      { integration: '' },
      { besondereTueren: [] },
      { planungsstand: '' },
      { wunschzeitraum: '' },
      { service: [] },
      { strasse: '' },
      { plz: '' },
      { ort: '' },
    ];
    for (const teil of fehlerhaft) {
      expect((await submitRecord(eingabe({ ...EINGABE, ...teil }))).ok, JSON.stringify(teil)).toBe(false);
    }
    expect(stored).toHaveLength(0);
  });

  it('nimmt nur Werte aus den Auswahllisten, Zahlen nur als Ziffern und nur erwartete Dateiarten', async () => {
    const payload = eingabe().payload;
    for (const falsch of [
      { objekt: 'raumstation' },
      { medien: ['karte', 'zauberstab'] },
      { medien: ['karte', 'karte'] },
      { besondereTueren: ['falltuer'] },
      { gaeste: 'ca. 40' },
      { etagen: 0 },
    ]) {
      expect((await submitRecord(eingabe(EINGABE, { payload: { ...payload, ...falsch } }))).ok, JSON.stringify(falsch)).toBe(false);
    }
    const schein = { fileName: 'schein.jpg', sizeBytes: 1, mimeType: 'image/jpeg', category: 'fahrzeugschein' as const };
    expect((await submitRecord(eingabe(EINGABE, { uploads: [...UPLOADS, schein] }))).ok).toBe(false);
    expect(stored).toHaveLength(0);
  });

  it('übernimmt Kontaktfelder aus dem geprüften Kontakt und keine fremden Felder', async () => {
    const payload = { ...eingabe().payload, vorname: 'Gefälscht', email: 'falsch@example.org', betragCents: 1 };
    const { antwort, vorgang } = await absenden(EINGABE, { payload });
    expect(antwort.ok).toBe(true);
    expect(vorgang.payload).toMatchObject({ vorname: 'Max', email: 'max@example.org' });
    expect(vorgang.payload).not.toHaveProperty('betragCents');
  });

  it('speichert „Divers“ als Angabe, schreibt es aber nie vor den Namen (REQ-58)', async () => {
    const { antwort, vorgang } = await absenden({ ...EINGABE, anrede: 'Divers' });
    expect(antwort.ok).toBe(true);
    expect(vorgang.contact.salutation).toBe('Divers');
    const pdf = blattText(vorgangsblattInhalt({ vorgang, firma: defaults.settings().company, jetzt: JETZT }));
    expect(pdf).toContain('Name: Max Mustermann');
    expect(pdf).not.toContain('Divers');
  });

  it('verwirft Angaben zu Fragen, die nicht mehr gestellt werden', async () => {
    const { antwort, vorgang } = await absenden({ ...EINGABE, objekt: 'hotel', standorte: 'ein-objekt', integration: 'nein', erweiterung: 'keine' });
    expect(antwort.ok).toBe(true);
    expect(vorgang.payload).toMatchObject({ objektAnders: '', standorteNotiz: '', integrationNotiz: '', erweiterungUmfang: '' });
  });
});

describe('Zutrittskonfigurator im Browser (B28-OBJEKT-01)', () => {
  it('fragt die Felder des Briefings in den Schritten ab', () => {
    // Objektarten, besondere Türen und Bausteine aus dem Briefing (S. 13).
    expect(validate({ ...INITIAL, objekt: 'hotel' }, 'objekt')).toBe(true);
    expect(validate({ ...INITIAL, objekt: 'anderes' }, 'objekt')).toBe(false);
    expect(validate({ ...INITIAL, besondereTueren: ['keine'] }, 'tueren')).toBe(true);
    expect(validate({ ...INITIAL, vorhandeneTechnik: ['unbekannt'], integration: 'unklar' }, 'integration')).toBe(true);
    expect(validate({ ...INITIAL, service: ['montage'], planungsstand: 'idee' }, 'service')).toBe(false);
    expect(validate({ ...INITIAL, berechtigungen: ['keine'], gaeste: '12a' }, 'berechtigungen')).toBe(false);
    // Ein Zeichen genügt für jeden Namen, wie in den übrigen Anfragen (REQ-08).
    const kontakt = { ...INITIAL, vorname: 'X', nachname: 'Ö', email: 'erika@example.org', telefon: '0641123456', strasse: 'Prüfweg 1', plz: '35576', ort: 'Wetzlar' };
    expect(validate(kontakt, 'zusammenfassung')).toBe(true);
    expect(validate({ ...kontakt, nachname: ' ' }, 'zusammenfassung')).toBe(false);
  });

  it('„Weiß ich nicht“, „Nichts davon“ und „Noch offen“ schließen andere Antworten aus', () => {
    expect(toggleMulti(['mechanisch', 'leser'], 'unbekannt')).toEqual(['unbekannt']);
    expect(toggleMulti(['unbekannt'], 'leser')).toEqual(['leser']);
    expect(toggleMulti(['haupteingang'], 'keine')).toEqual(['keine']);
    expect(toggleMulti(['wandleser'], 'offen')).toEqual(['offen']);
  });

  it('verspricht beim Garagentor nichts: Anbindung an den Antrieb im Einzelfall', async () => {
    const { BESONDERE_TUEREN } = await import('./zutritt');
    const tor = BESONDERE_TUEREN.find((t) => t.id === 'garagentor');
    expect(tor?.description).toMatch(/Antrieb ab\. Das prüfen wir im Einzelfall\./);
    expect(BESONDERE_TUEREN.map((t) => t.title)).toEqual(
      expect.arrayContaining(['Haupteingang', 'Nebeneingang', 'Garagentor', 'Tür im Fluchtweg', 'Brandschutztür', 'Technikraum']),
    );
  });
});

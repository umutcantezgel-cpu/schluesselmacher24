import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { VorgangsAnlage } from '@/lib/data';
import { defaults } from '@/lib/data/defaults';
import { betriebNeuerVorgang } from '@/lib/mail/vorlagen/betrieb-neuer-vorgang';
import { kundeEingang } from '@/lib/mail/vorlagen/kunde-eingang';
import type { Blatt } from '@/lib/pdf/blatt';
import { erzeugePdf } from '@/lib/pdf/erzeuge-pdf';
import { vorgangsblattInhalt } from '@/lib/pdf/vorgangsblatt';
import { buildReference } from '@/lib/reference';
import type { BusinessRecord, SchluesselprofilEinstellung } from '@/lib/types';

import { formatCents } from '@/lib/format';

import {
  HAUPTSCHLUESSEL,
  INITIAL,
  LIEFERZEIT_LANG,
  PRUEFSCHRITTE,
  SCHLIESSANLAGE_QUELLE,
  bauformenAusKatalog,
  buildPayloadBase,
  buildSummary,
  gesperrtHinweis,
  recommend,
  tuerenFuerWohnungen,
  validateStep,
  type DoorEntry,
  type ProjectData,
} from './schliessanlage';
import { FREIE_ANGABEN_HINWEIS } from './mailtexte';
import { FORM, SCHLIESSANLAGE_EINGABE as EINGABE, SCHLIESSANLAGE_KONTAKT as contact, SCHLIESSANLAGE_UPLOADS as UPLOADS } from '@/test/projektanfrage-eingaben';

/*
 * Paket B28-OBJEKT-01, mechanische Schließanlage: „Die gesamte Anfrage muss mit allen Auswahlwerten und Anhängen
 * bei uns ankommen. Kein verlorenes Formularfeld.“ Der Test füllt jedes Feld des Konfigurators mit einem eigenen
 * Wert, schickt es wie der Browser über `submitRecord` und prüft Feld für Feld: Vorgangsdaten, PDF-Text des
 * Vorgangsblatts, Kundenmail und Betriebsmail. Freitext und Dateinamen nennt die Kundenmail nur als
 * „übermittelt“ (Schutz vor Missbrauch der Mail); die Betriebsmail trägt sie im angehängten Vorgangsblatt.
 * Alle Daten sind erfunden (G4).
 */

const stored: BusinessRecord[] = [];

vi.mock('next/headers', () => ({ headers: async () => new Headers({ 'x-forwarded-for': '203.0.113.9' }) }));

const einstellung = vi.hoisted(() => ({ keyProfile: undefined as SchluesselprofilEinstellung | undefined }));
vi.mock('@/lib/data', () => ({
  getSettings: async () => ({ ...defaults.settings(), ...einstellung }),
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




/** Wie der Browser: Daten des Konfigurators, dazu eine gefälschte Zusammenfassung, die der Server verwerfen muss. */
function eingabe(daten: ProjectData = EINGABE, teil: Partial<Parameters<typeof aktion>[0]> = {}): Parameters<typeof aktion>[0] {
  return {
    kind: 'projekt',
    area: 'schliessanlagen',
    process: 'projektkonfigurator',
    contact,
    payload: { quelle: SCHLIESSANLAGE_QUELLE, ...buildPayloadBase(daten) },
    summary: [{ title: 'Preis', rows: [{ label: 'Pauschalpreis', value: '1,00 € gefälscht' }] }],
    uploads: UPLOADS,
    ...teil,
  };
}

/** Text eines Vorgangsblatts: Kopf, Abschnitte, Zeilen als „Name: Wert“, Tabellenzeilen mit „ · “. */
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

/**
 * Erwartung je Feld: Zeilen im PDF-Text und in beiden Mails. Bei Freitext steht in der Mail nur der Name des Feldes
 * unter „übermittelt“ (`frei`), der Wert nie.
 */
interface Erwartung {
  pdf: string[];
  mail?: string[];
  frei?: { name: string; wert: string };
}

const TUER1 = `${FORM.label} · BKS · außen 30 / innen 35 mm · mit Not- und Gefahrenfunktion · 2 Stück`;
const TUER2 = 'Bauform offen · BKS · Maß noch nicht gemessen · vorgemerkt, noch nicht bestellt';

const FELDER: Record<keyof ProjectData, Erwartung> = {
  customerType: { pdf: ['Art des Auftraggebers: Mehrere Liegenschaften'], mail: ['Art des Auftraggebers: Mehrere Liegenschaften'] },
  organisation: { pdf: ['Organisation: Wohnbau Testgenossenschaft'], frei: { name: 'Organisation', wert: 'Wohnbau Testgenossenschaft' } },
  objektart: { pdf: ['Objektart: Anderes Objekt: Ferienanlage Testdorf'], mail: ['Objektart: Anderes Objekt'] },
  objektartAnders: { pdf: ['Objektart: Anderes Objekt: Ferienanlage Testdorf'], frei: { name: 'Beschreibung des Objekts', wert: 'Ferienanlage Testdorf' } },
  standort: { pdf: ['Standort: 35576 Wetzlar-Testviertel'], frei: { name: 'Standort', wert: 'Wetzlar-Testviertel' } },
  buildings: { pdf: ['Gebäude: 2'], mail: ['Gebäude: 2'] },
  properties: { pdf: ['Liegenschaften: 3'], mail: ['Liegenschaften: 3'] },
  areas: { pdf: ['Bereiche: 7'], mail: ['Bereiche: 7'] },
  doorCount: { pdf: ['Türen (geschätzt): 11'], mail: ['Türen (geschätzt): 11'] },
  lockPoints: { pdf: ['Zylinder und Schließstellen (geschätzt): 13'], mail: ['Zylinder und Schließstellen (geschätzt): 13'] },
  objectNote: { pdf: ['Hinweise zum Objekt: Tiefgarage mit Rolltor Testnotiz'], frei: { name: 'Hinweise zum Objekt', wert: 'Rolltor Testnotiz' } },
  crossPropertyKeys: {
    pdf: ['Übergreifende Schlüssel: Ja, einzelne Schlüssel sollen mehrere Liegenschaften öffnen'],
    mail: ['Übergreifende Schlüssel: Ja, einzelne Schlüssel sollen mehrere Liegenschaften öffnen'],
  },
  userCount: { pdf: ['Personen mit Schlüssel (geschätzt): 17'], mail: ['Personen mit Schlüssel (geschätzt): 17'] },
  hasExisting: { pdf: ['Anlage vorhanden: Ja, eine Anlage ist vorhanden'], mail: ['Bestehende Anlage: Ja, eine Anlage ist vorhanden'] },
  existingManufacturer: { pdf: ['Hersteller: Testhersteller Alpha'], frei: { name: 'Hersteller der bestehenden Anlage', wert: 'Testhersteller Alpha' } },
  existingSystem: { pdf: ['System oder Anlagennummer: Anlage T-4711'], frei: { name: 'System oder Anlagennummer', wert: 'T-4711' } },
  securityCard: { pdf: ['Vorhandene Sicherungskarte: Nicht bekannt'], mail: ['Vorhandene Sicherungskarte: Nicht bekannt'] },
  desiredSystem: { pdf: ['Gewünschte Marke: BKS'], mail: ['Gewünschte Marke: BKS'] },
  // Nur bei ABUS, eigene Tests in schliessanlage-abus.test.ts (A-202).
  abusModell: { pdf: [] },
  bauart: { pdf: [] },
  teile: { pdf: [] },
  teileHinweis: { pdf: [] },
  // Nur beim Mehrfamilienhaus, eigener Test unten (REQ-43a).
  wohnungen: { pdf: [] },
  expandDoors: { pdf: ['Geplante Ergänzungen: weitere Türen'], mail: ['Geplante Ergänzungen: weitere Türen'] },
  expandUsers: { pdf: ['Geplante Ergänzungen: weitere Türen'], mail: ['Geplante Ergänzungen: weitere Türen'] },
  expansionHorizon: { pdf: ['Zeitliche Einschätzung: Erweiterung ist bereits absehbar'], mail: ['Zeitliche Einschätzung: Erweiterung ist bereits absehbar'] },
  expansionNote: { pdf: ['Hinweise zur Erweiterung: Dachgeschoss Testausbau'], frei: { name: 'Hinweise zur Erweiterung', wert: 'Dachgeschoss Testausbau' } },
  doors: {
    pdf: [`Tür 1: Haustür Test · ${TUER1} · Brandschutz Testtür`, `Tür 2: Keller Test · ${TUER2}`],
    mail: [`Tür 1: ${TUER1}`, `Tür 2: ${TUER2}`],
    frei: { name: 'Bezeichnungen der Türen', wert: 'Haustür Test' },
  },
  groups: {
    pdf: [
      'Schlüssel 1: Generalschlüssel Test · öffnet: Haustür Test, Keller Test · 5 Stück',
      'Schlüssel 2: Reinigung Test · öffnet: Keller Test · 8 Stück',
      'Schlüssel gesamt: 13',
    ],
    mail: ['Schlüssel 1: öffnet Tür 1, 2 · 5 Stück', 'Schlüssel 2: öffnet Tür 2 · 8 Stück', 'Schlüssel gesamt: 13'],
    frei: { name: 'Namen der Schlüssel', wert: 'Generalschlüssel Test' },
  },
  access: {
    pdf: ['Schließmatrix: Türen und Schlüssel', 'Haustür Test: Generalschlüssel Test', 'Keller Test: Generalschlüssel Test, Reinigung Test'],
    mail: ['Schlüssel 1: öffnet Tür 1, 2', 'Schlüssel 2: öffnet Tür 2'],
  },
  installation: { pdf: ['Montage: Montage durch uns gewünscht'], mail: ['Montage: Montage durch uns gewünscht'] },
  consultation: { pdf: ['Beratung: Beratungstermin vor Ort bei Ihnen'], mail: ['Beratung: Beratungstermin vor Ort bei Ihnen'] },
  timeframe: { pdf: ['Gewünschter Zeitraum: In den nächsten Monaten'], mail: ['Gewünschter Zeitraum: In den nächsten Monaten'] },
  serviceNote: { pdf: ['Hinweise zum Service: Bitte vorher Testanruf'], frei: { name: 'Hinweise zum Service', wert: 'vorher Testanruf' } },
  contact: {
    pdf: ['Name: Frau Erika Muster · Testfirma Muster', 'E-Mail: erika@example.org', 'Telefon: 0301234567', 'Anschrift: Musterweg 1, 35576 Wetzlar, Deutschland'],
  },
  consent: { pdf: ['Einwilligung erteilt: ja'] },
};

beforeEach(() => {
  stored.length = 0;
  resetRateLimits();
});

async function absenden(daten: ProjectData = EINGABE, teil: Partial<Parameters<typeof aktion>[0]> = {}) {
  const antwort = await submitRecord(eingabe(daten, teil));
  return { antwort, vorgang: stored[0] };
}

describe('Projektanfrage Schließanlage: nichts geht verloren (B28-OBJEKT-01)', () => {
  it('erfasst jedes Feld des Konfigurators in der Prüfliste', () => {
    expect(Object.keys(FELDER).sort()).toEqual(Object.keys(INITIAL).sort());
  });

  it('Eingabe → Vorgangsdaten → PDF-Text → Kundenmail und Betriebsmail, Feld für Feld', async () => {
    const { antwort, vorgang } = await absenden();
    expect(antwort.ok).toBe(true);
    expect(vorgang.kind).toBe('projekt');

    // Vorgangsdaten: jedes Feld wie eingegeben, Kontakt aus der geprüften Eingabe, Empfehlung vom Server.
    for (const feld of Object.keys(FELDER) as Array<keyof ProjectData>) {
      expect(vorgang.payload[feld], feld).toEqual(EINGABE[feld]);
    }
    expect(vorgang.contact).toMatchObject(contact);
    expect(vorgang.payload).toMatchObject({
      quelle: SCHLIESSANLAGE_QUELLE,
      empfehlung: 'Generalhauptschlüsselanlage (GHS)',
      gewuenschtesSystem: 'BKS',
      bauformen: { [FORM.id]: FORM.label },
    });
    expect(vorgang.uploads.map((u) => [u.category, u.fileName])).toEqual(UPLOADS.map((u) => [u.category, u.fileName]));

    // Die Zusammenfassung aus dem Browser fällt weg; die des Servers nennt keinen Pauschalpreis.
    expect(JSON.stringify(vorgang.summary)).not.toContain('gefälscht');
    expect(vorgang.summary.flatMap((s) => s.rows)).toContainEqual({ label: 'Preis', value: 'Kein Pauschalpreis: Das Angebot folgt nach Prüfung Ihrer Angaben.' });

    const blatt = vorgangsblattInhalt({ vorgang, firma: defaults.settings().company, jetzt: JETZT });
    const pdf = blattText(blatt);
    const kunde = kundeEingang({ vorgang, token: 'x'.repeat(43), onlineZahlung: false, kontext: { site: SITE } });
    const betrieb = betriebNeuerVorgang({ vorgang, adminUrl: `${SITE}/admin/42`, kontext: { site: SITE }, anhang: 'angehaengt' });

    for (const [feld, erwartung] of Object.entries(FELDER) as Array<[keyof ProjectData, Erwartung]>) {
      for (const zeile of erwartung.pdf) expect(pdf, `${feld} im PDF`).toContain(zeile);
      for (const zeile of erwartung.mail ?? []) {
        expect(kunde.text, `${feld} in der Kundenmail`).toContain(zeile);
        expect(betrieb.text, `${feld} in der Betriebsmail`).toContain(zeile);
      }
      if (erwartung.frei) {
        // Freitext: in der Mail nur als „übermittelt“, im Vorgangsblatt (Anhang der Betriebsmail) vollständig.
        const uebermittelt = kunde.text.split('\n').find((z) => z.startsWith(`${FREIE_ANGABEN_HINWEIS}:`)) ?? '';
        expect(uebermittelt, `${feld} als übermittelt`).toContain(erwartung.frei.name);
        expect(betrieb.text).toContain(uebermittelt);
        expect(kunde.text, `${feld} nicht wörtlich in der Kundenmail`).not.toContain(erwartung.frei.wert);
        expect(kunde.html, `${feld} nicht wörtlich in der Kundenmail`).not.toContain(erwartung.frei.wert);
        expect(pdf, `${feld} wörtlich im PDF`).toContain(erwartung.frei.wert);
      }
    }
    // Feste Zeilen zur Lieferung (REQ-42, REQ-43n, REQ-44): Profil, Karte ohne Aufpreis, Lieferzeit.
    for (const zeile of ['Schlüsselprofil: Werksprofil des Herstellers', `Sicherungskarte: inklusive, ${formatCents(0)}`, `Lieferzeit: ${LIEFERZEIT_LANG}`]) {
      expect(pdf).toContain(zeile);
      expect(kunde.text).toContain(zeile);
      expect(betrieb.text).toContain(zeile);
    }

    // Ein nicht gewählter Wunsch erscheint nirgends als gewählt.
    expect(pdf).not.toContain('weitere Nutzer');

    // Anhänge: im PDF mit Namen, in den Mails nach Art und Anzahl, nie mit Dateinamen.
    for (const datei of UPLOADS) expect(pdf).toContain(datei.fileName);
    expect(pdf).toContain('Schließplan oder Sicherungskarte: karte-test.jpg');
    expect(pdf).toContain('Skizze, Grundriss oder Türliste: skizze-test.pdf');
    expect(kunde.text).toContain('Unterlagen: Schließplan oder Sicherungskarte (1), Skizze, Grundriss oder Türliste (1)');
    expect(betrieb.text).toContain('Unterlagen: Dokument, Grundriss');
    for (const datei of UPLOADS) {
      expect(kunde.text).not.toContain(datei.fileName);
      expect(betrieb.text).not.toContain(datei.fileName);
    }
    expect(kunde.text).toContain('Ihre Projektangaben');
    expect(kunde.betreff).toBe(`Schließanlagen: Projektanfrage eingegangen (${vorgang.reference})`);
    expect(kunde.html).not.toMatch(/<script|<img/i);

    // Das PDF entsteht wirklich (Anhang der Betriebsmail).
    const datei = await erzeugePdf(blatt, { komprimieren: false });
    expect(datei.length).toBeGreaterThan(5000);
  });
});

describe('Projektanfrage Schließanlage: Schlüsselprofil aus den Einstellungen (REQ-42)', () => {
  const TEXT = 'Ihre Anlage liefern wir in einem erfundenen Testprofil.';
  afterEach(() => {
    einstellung.keyProfile = undefined;
  });
  const mails = (vorgang: BusinessRecord) => [
    kundeEingang({ vorgang, token: 'x'.repeat(43), onlineZahlung: false, kontext: { site: SITE } }).text,
    betriebNeuerVorgang({ vorgang, adminUrl: `${SITE}/admin/42`, kontext: { site: SITE }, anhang: 'angehaengt' }).text,
  ];

  it('speichert das beim Absenden gültige Eigenprofil; Zusammenfassung und Mails nennen es auch nach dem Zurückstellen', async () => {
    einstellung.keyProfile = { profil: 'eigenprofil', eigenprofilText: TEXT };
    const { antwort, vorgang } = await absenden();
    expect(antwort.ok).toBe(true);
    expect(vorgang.payload.lieferprofil).toEqual({ profil: 'eigenprofil', text: TEXT });
    einstellung.keyProfile = undefined;
    expect(vorgang.summary.flatMap((s) => s.rows)).toContainEqual({ label: 'Schlüsselprofil', value: `Eigenprofil. ${TEXT}` });
    for (const mail of mails(vorgang)) expect(mail).toContain(`Schlüsselprofil: Eigenprofil. ${TEXT}`);
  });

  it('nimmt kein Profil aus dem Browser und bleibt ohne gepflegten Text beim Werksprofil', async () => {
    const gefaelscht = { ...eingabe().payload, lieferprofil: { profil: 'eigenprofil', text: 'gefälscht' } };
    for (const keyProfile of [undefined, { profil: 'eigenprofil' as const, eigenprofilText: ' ' }]) {
      einstellung.keyProfile = keyProfile;
      const { antwort, vorgang } = await absenden(EINGABE, { payload: gefaelscht });
      expect(antwort.ok).toBe(true);
      expect(vorgang.payload.lieferprofil).toEqual({ profil: 'werksprofil' });
      expect(JSON.stringify(vorgang)).not.toContain('gefälscht');
    }
  });

  it('ältere Vorgänge ohne gespeichertes Profil nennen in den Mails weiter das Werksprofil', async () => {
    const { vorgang } = await absenden();
    const alt = { ...vorgang.payload };
    delete alt.lieferprofil;
    for (const mail of mails({ ...vorgang, payload: alt })) expect(mail).toContain('Schlüsselprofil: Werksprofil des Herstellers');
  });
});

describe('Projektanfrage Schließanlage: Prüfung auf dem Server (B28-OBJEKT-01)', () => {
  it('lehnt ein Projekt ohne bekannte Quelle und eine Quelle in falscher Art ab', async () => {
    const ohneQuelle = { ...eingabe().payload };
    delete ohneQuelle.quelle;
    expect((await submitRecord(eingabe(EINGABE, { payload: ohneQuelle }))).ok).toBe(false);
    expect((await submitRecord(eingabe(EINGABE, { kind: 'anfrage', process: 'gefuehrte-anfrage' }))).ok).toBe(false);
    expect((await submitRecord(eingabe(EINGABE, { area: 'elektronische-zutrittsloesungen' }))).ok).toBe(false);
    expect(stored).toHaveLength(0);
  });

  it('verlangt jede Pflichtangabe des Konfigurators, auch ohne Browser', async () => {
    const fehlerhaft: Array<Partial<ProjectData>> = [
      { objektart: '' },
      { standort: '  ' },
      { objektart: 'anderes', objektartAnders: '' },
      { customerType: '' },
      { desiredSystem: '' },
      // ABUS nur mit Modell (A-202).
      { desiredSystem: 'abus' },
      { securityCard: '' },
      { expansionHorizon: '' },
      { installation: '' },
      { consultation: '' },
      { timeframe: '' },
      { consent: false },
      { doors: [{ ...EINGABE.doors[0], label: '' }] },
      { groups: [EINGABE.groups[1]], access: {} },
      { groups: [{ ...EINGABE.groups[1], name: ' ' }] },
      // Mehrere Liegenschaften bleiben mindestens zwei (REQ-43b, sichtbar begründet).
      { properties: 0 },
    ];
    for (const teil of fehlerhaft) {
      expect((await submitRecord(eingabe({ ...EINGABE, ...teil }))).ok, JSON.stringify(teil)).toBe(false);
    }
    expect(stored).toHaveLength(0);
  });

  it('nimmt nur Werte aus den Listen, Zylindertypen aus dem Katalog und erwartete Dateiarten', async () => {
    const payload = eingabe().payload;
    expect((await submitRecord(eingabe(EINGABE, { payload: { ...payload, objektart: 'burg' } }))).ok).toBe(false);
    expect((await submitRecord(eingabe(EINGABE, { payload: { ...payload, doors: [{ ...EINGABE.doors[0], type: 'erfunden' }] } }))).ok).toBe(false);
    // Zähler: 0 ist erlaubt (REQ-43b, Test unten), negativ und gebrochen nicht.
    for (const buildings of [-1, 1.5]) {
      expect((await submitRecord(eingabe(EINGABE, { payload: { ...payload, buildings } }))).ok, String(buildings)).toBe(false);
    }
    const schein = { fileName: 'schein.jpg', sizeBytes: 1, mimeType: 'image/jpeg', category: 'fahrzeugschein' as const };
    expect((await submitRecord(eingabe(EINGABE, { uploads: [...UPLOADS, schein] }))).ok).toBe(false);
    expect(stored).toHaveLength(0);
  });

  it('übernimmt keine fremden Felder, keine Empfehlung aus dem Browser und nur Türen der Liste in der Matrix', async () => {
    const payload = {
      ...eingabe().payload,
      betragCents: 1,
      empfehlung: 'Gleichschließung',
      access: { [HAUPTSCHLUESSEL]: ['t-a', 't-a', 'erfunden'], 'g-b': ['t-b'], 'g-x': ['t-a'] },
    };
    const { antwort, vorgang } = await absenden(EINGABE, { payload });
    expect(antwort.ok).toBe(true);
    expect(vorgang.payload).not.toHaveProperty('betragCents');
    expect(vorgang.payload.empfehlung).toBe('Generalhauptschlüsselanlage (GHS)');
    expect(vorgang.payload.access).toEqual({ [HAUPTSCHLUESSEL]: ['t-a'], 'g-b': ['t-b'] });
  });

  it('verwirft Angaben zu Fragen, die nicht mehr gestellt werden', async () => {
    const { antwort, vorgang } = await absenden({ ...EINGABE, hasExisting: 'nein', objektart: 'buero', customerType: 'unternehmen' });
    expect(antwort.ok).toBe(true);
    expect(vorgang.payload).toMatchObject({ existingManufacturer: '', existingSystem: '', securityCard: '', objektartAnders: '', crossPropertyKeys: '' });
    expect(JSON.stringify(vorgang.summary)).not.toContain('Testhersteller Alpha');
  });

  it('REQ-43a: ein Mehrfamilienhaus mit Wohnungen kommt mit Türen, Schlüsseln und Anzahl an', async () => {
    const { antwort, vorgang } = await absenden({ ...EINGABE, ...tuerenFuerWohnungen(3), objektart: 'mehrfamilienhaus', wohnungen: 3 });
    expect(antwort.ok).toBe(true);
    const zeilen = vorgang.summary.flatMap((s) => s.rows);
    expect(zeilen).toContainEqual({ label: 'Wohnungen', value: '3' });
    expect(zeilen).toContainEqual({ label: 'Wohnung 2', value: 'Hauptschlüssel, Wohnung 2' });
    // Bei anderen Objekten fällt die Angabe weg.
    stored.length = 0;
    expect((await absenden({ ...EINGABE, wohnungen: 3 })).vorgang.payload.wohnungen).toBe(0);
  });

  it('REQ-43b: jeder Zähler darf 0 sein, auch Türen und Schlüssel (vorgemerkt)', async () => {
    const { antwort, vorgang } = await absenden({
      ...EINGABE,
      customerType: 'privat',
      buildings: 0,
      properties: 0,
      areas: 0,
      doorCount: 0,
      lockPoints: 0,
      userCount: 0,
      wohnungen: 0,
      doors: EINGABE.doors.map((door) => ({ ...door, qty: 0 })),
      groups: EINGABE.groups.map((group) => ({ ...group, schluessel: 0 })),
    });
    expect(antwort.ok).toBe(true);
    expect(vorgang.summary.flatMap((s) => s.rows)).toContainEqual({ label: 'Schlüssel gesamt', value: '0' });
  });

  it('REQ-43e: Maße nur aus der Liste der Bauform, 30/32 lehnt der Server ab, das Vorhangschloss hat kein Maß', async () => {
    const mitTuer = (teil: Partial<DoorEntry>) => ({ ...EINGABE, doors: [{ ...EINGABE.doors[0], ...teil }, EINGABE.doors[1]] });
    const gueltig: Array<Partial<DoorEntry>> = [
      { measureA: '30', measureB: '30' },
      { measureA: '30', measureB: '35' },
      { measureA: '27', measureB: '35' },
      { measureA: '', measureB: '' },
      { type: '', measureA: '30', measureB: '35' },
      { type: 'halbzylinder', measureA: '30', measureB: '' },
      { type: 'vorhangschloss', measureA: '', measureB: '' },
    ];
    const ungueltig: Array<Partial<DoorEntry>> = [
      { measureA: '30', measureB: '32' },
      { type: '', measureA: '30', measureB: '32' },
      { measureA: '3e1', measureB: '30' },
      { measureA: '30 ', measureB: '3' },
      { type: 'halbzylinder', measureA: '30', measureB: '30' },
      { type: 'halbzylinder', measureA: '80', measureB: '' },
      { type: 'vorhangschloss', measureA: '30', measureB: '' },
    ];
    for (const teil of gueltig) {
      resetRateLimits();
      expect((await absenden(mitTuer(teil))).antwort.ok, JSON.stringify(teil)).toBe(true);
    }
    for (const teil of ungueltig) {
      resetRateLimits();
      expect((await absenden(mitTuer(teil))).antwort.ok, JSON.stringify(teil)).toBe(false);
    }
  });

  it('E-05: BKS mit 27 mm innen lehnt der Server ab, ABUS auf Anfrage und offen mit 27 mm innen bleiben erlaubt', async () => {
    const mitTuer = (desiredSystem: ProjectData['desiredSystem']): ProjectData => ({
      ...EINGABE,
      desiredSystem,
      abusModell: desiredSystem === 'abus' ? 'magtec-1500' : '',
      doors: [{ ...EINGABE.doors[0], measureA: '30', measureB: '27' }, EINGABE.doors[1]],
    });
    resetRateLimits();
    expect((await absenden(mitTuer('bks'))).antwort.ok).toBe(false);
    resetRateLimits();
    expect((await absenden(mitTuer('abus'))).antwort.ok).toBe(true);
    resetRateLimits();
    expect((await absenden(mitTuer('offen'))).antwort.ok).toBe(true);
  });

  it('E-05: ein Entwurf mit BKS und 27 mm innen stürzt nicht ab, sondern nennt den Hinweis und sperrt den Schritt', () => {
    const entwurf: ProjectData = {
      ...EINGABE,
      desiredSystem: 'bks',
      doors: [{ ...EINGABE.doors[0], measureA: '30', measureB: '27' }, EINGABE.doors[1]],
    };
    expect(validateStep(entwurf, 'tueren')).toBe(false);
    expect(gesperrtHinweis(entwurf, 'tueren')).toBe('Tür 1: Bei BKS liegt 27 mm nur außen. Wählen Sie für innen ein anderes Maß.');
    expect(() => buildSummary(buildPayloadBase(entwurf), bauformenAusKatalog(defaults.cylinderCatalog()), [], recommend(entwurf))).not.toThrow();
  });

  it('REQ-43f: die Gefahrenfunktion bleibt nur beim Doppelzylinder', async () => {
    const { vorgang } = await absenden({ ...EINGABE, doors: [{ ...EINGABE.doors[0], type: 'knaufzylinder' }, EINGABE.doors[1]] });
    expect((vorgang.payload.doors as DoorEntry[])[0].gefahrenfunktion).toBe(false);
    expect(JSON.stringify(vorgang.summary)).not.toContain('Gefahrenfunktion');
  });

  it('REQ-23: BKS mit 27 mm steht in Vorgang, Vorgangsblatt und beiden Mails als „nur einseitig von außen“', async () => {
    const { antwort, vorgang } = await absenden({ ...EINGABE, doors: [{ ...EINGABE.doors[0], measureA: '27' }, EINGABE.doors[1]] });
    expect(antwort.ok).toBe(true);
    const tuer1 = `${FORM.label} · BKS · außen 27 / innen 35 mm · mit Not- und Gefahrenfunktion, nur einseitig von außen · 2 Stück`;
    expect(vorgang.summary.flatMap((s) => s.rows).find((r) => r.label === 'Tür 1')?.value).toContain(tuer1);
    expect(blattText(vorgangsblattInhalt({ vorgang, firma: defaults.settings().company, jetzt: JETZT }))).toContain(tuer1);
    expect(kundeEingang({ vorgang, token: 'x'.repeat(43), onlineZahlung: false, kontext: { site: SITE } }).text).toContain(`Tür 1: ${tuer1}`);
    expect(betriebNeuerVorgang({ vorgang, adminUrl: `${SITE}/admin/42`, kontext: { site: SITE }, anhang: 'angehaengt' }).text).toContain(`Tür 1: ${tuer1}`);
  });

  it('REQ-43j: Fotos von Türen und Zylindern nimmt dieser Weg nicht mehr an', async () => {
    const foto = { fileName: 'tuer-test.jpg', sizeBytes: 1000, mimeType: 'image/jpeg', category: 'objektfoto' as const };
    expect((await submitRecord(eingabe(EINGABE, { uploads: [...UPLOADS, foto] }))).ok).toBe(false);
    expect(stored).toHaveLength(0);
  });

  it('REQ-43m: Zeitraum nur „zeitnah“ oder „in den nächsten Monaten“; Budget und Einbautermin fallen weg', async () => {
    const payload = eingabe().payload;
    for (const timeframe of ['laufendes-jahr', 'offen']) {
      expect((await submitRecord(eingabe(EINGABE, { payload: { ...payload, timeframe } }))).ok, timeframe).toBe(false);
    }
    const { vorgang } = await absenden(EINGABE, { payload: { ...payload, budget: '9.000 Euro', einbautermin: 'im Juni' } });
    expect(vorgang.payload).not.toHaveProperty('budget');
    expect(vorgang.payload).not.toHaveProperty('einbautermin');
  });

  it('REQ-45: das ausführliche Gespräch ist wählbar und nennt keinen Betrag', async () => {
    const { antwort, vorgang } = await absenden({ ...EINGABE, consultation: 'ausfuehrlich' });
    expect(antwort.ok).toBe(true);
    expect(vorgang.summary.flatMap((s) => s.rows)).toContainEqual({ label: 'Beratung', value: 'Ausführliches Beratungsgespräch, kostenpflichtig' });
  });

  it('REQ-43i: der Server prüft neun Schritte, „schluessel“ und „nutzer“ gibt es nicht mehr', () => {
    expect(PRUEFSCHRITTE).toEqual(['kundentyp', 'objekt', 'bestand', 'erweiterung', 'tueren', 'berechtigungen', 'dokumente', 'service', 'abschluss']);
  });
});

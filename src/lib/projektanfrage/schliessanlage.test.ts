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

import { FREIE_ANGABEN_HINWEIS, INITIAL, SCHLIESSANLAGE_QUELLE, buildPayloadBase, type ProjectData } from './schliessanlage';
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

const POS1_PDF = `Position 1: Haustür Test · ${FORM.label} · 30 / 35 mm · 2 Stück · Panikfunktion Testtür`;
const POS2_PDF = 'Position 2: Keller Test · Zylindertyp offen · Maß noch nicht gemessen · 1 Stück';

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
  userCount: { pdf: ['Nutzer insgesamt: 17'], mail: ['Nutzer insgesamt: 17'] },
  keyHolders: { pdf: ['Schlüsselinhaber: 19'], mail: ['Schlüsselinhaber: 19'] },
  rolesNote: { pdf: ['Rollen und Abteilungen: Leitung und Hausmeister Testrolle'], frei: { name: 'Rollen und Abteilungen', wert: 'Hausmeister Testrolle' } },
  differentRights: { pdf: ['Unterschiedliche Rechte: Ja, nicht jeder soll jede Tür öffnen'], mail: ['Unterschiedliche Rechte: Ja, nicht jeder soll jede Tür öffnen'] },
  hasExisting: { pdf: ['Anlage vorhanden: Ja, eine Anlage ist vorhanden'], mail: ['Bestehende Anlage: Ja, eine Anlage ist vorhanden'] },
  existingManufacturer: { pdf: ['Hersteller: Testhersteller Alpha'], frei: { name: 'Hersteller der bestehenden Anlage', wert: 'Testhersteller Alpha' } },
  existingSystem: { pdf: ['System oder Anlagennummer: Anlage T-4711'], frei: { name: 'System oder Anlagennummer', wert: 'T-4711' } },
  securityCard: { pdf: ['Sicherungskarte: Nicht bekannt'], mail: ['Sicherungskarte: Nicht bekannt'] },
  desiredSystem: { pdf: ['Gewünschtes System (neue Anlage): BKS'], mail: ['Gewünschtes System: BKS'] },
  expandDoors: { pdf: ['Geplante Ergänzungen: weitere Türen, weitere Immobilien'], mail: ['Geplante Ergänzungen: weitere Türen, weitere Immobilien'] },
  expandUsers: { pdf: ['Geplante Ergänzungen: weitere Türen, weitere Immobilien'], mail: ['Geplante Ergänzungen: weitere Türen, weitere Immobilien'] },
  expandProperties: { pdf: ['Geplante Ergänzungen: weitere Türen, weitere Immobilien'], mail: ['Geplante Ergänzungen: weitere Türen, weitere Immobilien'] },
  expansionHorizon: { pdf: ['Zeitliche Einschätzung: Erweiterung ist bereits absehbar'], mail: ['Zeitliche Einschätzung: Erweiterung ist bereits absehbar'] },
  expansionNote: { pdf: ['Hinweise zur Erweiterung: Dachgeschoss Testausbau'], frei: { name: 'Hinweise zur Erweiterung', wert: 'Dachgeschoss Testausbau' } },
  doors: {
    pdf: [POS1_PDF, POS2_PDF],
    mail: [`Tür, Position 1: ${FORM.label} · 30 / 35 mm · 2 Stück`, 'Tür, Position 2: Zylindertyp offen · Maß offen · 1 Stück'],
    frei: { name: 'Bezeichnungen der Türen', wert: 'Haustür Test' },
  },
  masterKeyWanted: { pdf: ['Übergeordneter Schlüssel: Noch nicht entschieden'], mail: ['Übergeordneter Schlüssel: Noch nicht entschieden'] },
  groups: {
    pdf: [
      'Gruppe 1: Geschäftsführung Test · öffnet: Haustür Test, Keller Test · weitere: Briefkasten Test · 3 Personen',
      'Gruppe 2: Reinigung Test · öffnet: Keller Test · 4 Personen',
    ],
    mail: ['Gruppe 1: öffnet Position 1, 2 · 3 Personen', 'Gruppe 2: öffnet Position 2 · 4 Personen'],
    frei: { name: 'Namen der Gruppen', wert: 'Geschäftsführung Test' },
  },
  access: {
    pdf: ['Schließmatrix: Türen und Gruppen', 'Haustür Test: Geschäftsführung Test', 'Keller Test: Geschäftsführung Test, Reinigung Test'],
    mail: ['Gruppe 1: öffnet Position 1, 2', 'Gruppe 2: öffnet Position 2'],
  },
  hierarchyNote: { pdf: ['Rangfolge und Hierarchie: Leitung über allen Testgruppen'], frei: { name: 'Rangfolge der Gruppen', wert: 'allen Testgruppen' } },
  keys: {
    pdf: ['Schlüssel 1: Hausmeister Test · 5 Stück', 'Schlüssel 2: Mieter Test · 8 Stück', 'Schlüssel gesamt (geplant): 13'],
    mail: ['Schlüssel 1: 5 Stück', 'Schlüssel 2: 8 Stück', 'Schlüssel gesamt (geplant): 13'],
    frei: { name: 'Empfänger der Schlüssel', wert: 'Mieter Test' },
  },
  keyNote: { pdf: ['Hinweise zu den Schlüsseln: Zwei Reserveschlüssel Test'], frei: { name: 'Hinweise zu den Schlüsseln', wert: 'Reserveschlüssel Test' } },
  installation: { pdf: ['Montage: Montage durch uns gewünscht'], mail: ['Montage: Montage durch uns gewünscht'] },
  consultation: { pdf: ['Beratung: Beratungstermin im Objekt'], mail: ['Beratung: Beratungstermin im Objekt'] },
  timeframe: { pdf: ['Gewünschter Zeitraum: In den nächsten Monaten'], mail: ['Gewünschter Zeitraum: In den nächsten Monaten'] },
  einbautermin: { pdf: ['Geplanter Einbautermin: vor dem Einzug am 1. Juni'], frei: { name: 'Geplanter Einbautermin', wert: 'Einzug am 1. Juni' } },
  budget: { pdf: ['Budgetrahmen: bis 9.000 Euro Testrahmen'], frei: { name: 'Budgetrahmen', wert: '9.000 Euro Testrahmen' } },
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
    // Ein nicht gewählter Wunsch erscheint nirgends als gewählt.
    expect(pdf).not.toContain('weitere Nutzer');

    // Anhänge: im PDF mit Namen, in den Mails nach Art und Anzahl, nie mit Dateinamen.
    for (const datei of UPLOADS) expect(pdf).toContain(datei.fileName);
    expect(pdf).toContain('Fotos und Schließplan: karte-test.jpg');
    expect(pdf).toContain('Skizzen, Grundrisse und Türlisten: skizze-test.pdf');
    expect(pdf).toContain('Fotos von Türen und Zylindern: tuer-test.jpg');
    expect(kunde.text).toContain(
      'Unterlagen: Skizzen, Grundrisse und Türlisten (1), Fotos von Türen und Zylindern (1), Fotos, Sicherungskarte oder Schließplan der bestehenden Anlage (1)',
    );
    expect(betrieb.text).toContain('Unterlagen: Dokument, Grundriss, Objektfoto');
    for (const datei of UPLOADS) {
      expect(kunde.text).not.toContain(datei.fileName);
      expect(betrieb.text).not.toContain(datei.fileName);
    }
    expect(kunde.text).toContain('Ihre Projektangaben');
    expect(kunde.betreff).toBe(`Ihre Projektanfrage ${vorgang.reference} ist eingegangen`);
    expect(kunde.html).not.toMatch(/<script|<img/i);

    // Das PDF entsteht wirklich (Anhang der Betriebsmail).
    const datei = await erzeugePdf(blatt, { komprimieren: false });
    expect(datei.length).toBeGreaterThan(5000);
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
      { differentRights: '' },
      { desiredSystem: '' },
      { securityCard: '' },
      { expansionHorizon: '' },
      { masterKeyWanted: '' },
      { installation: '' },
      { consent: false },
      { doors: [{ ...EINGABE.doors[0], label: '' }] },
      { groups: [{ ...EINGABE.groups[1], doors: '' }], access: {} },
      { keys: [{ uid: 's-a', holder: '', count: 1 }] },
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
    expect((await submitRecord(eingabe(EINGABE, { payload: { ...payload, buildings: 0 } }))).ok).toBe(false);
    const schein = { fileName: 'schein.jpg', sizeBytes: 1, mimeType: 'image/jpeg', category: 'fahrzeugschein' as const };
    expect((await submitRecord(eingabe(EINGABE, { uploads: [...UPLOADS, schein] }))).ok).toBe(false);
    expect(stored).toHaveLength(0);
  });

  it('übernimmt keine fremden Felder, keine Empfehlung aus dem Browser und nur Türen der Liste in der Matrix', async () => {
    const payload = {
      ...eingabe().payload,
      betragCents: 1,
      empfehlung: 'Gleichschließung',
      access: { 'g-a': ['t-a', 't-a', 'erfunden'], 'g-b': ['t-b'], 'g-x': ['t-a'] },
    };
    const { antwort, vorgang } = await absenden(EINGABE, { payload });
    expect(antwort.ok).toBe(true);
    expect(vorgang.payload).not.toHaveProperty('betragCents');
    expect(vorgang.payload.empfehlung).toBe('Generalhauptschlüsselanlage (GHS)');
    expect(vorgang.payload.access).toEqual({ 'g-a': ['t-a'], 'g-b': ['t-b'] });
  });

  it('verwirft Angaben zu Fragen, die nicht mehr gestellt werden', async () => {
    const { antwort, vorgang } = await absenden({ ...EINGABE, hasExisting: 'nein', objektart: 'buero', customerType: 'unternehmen' });
    expect(antwort.ok).toBe(true);
    expect(vorgang.payload).toMatchObject({ existingManufacturer: '', existingSystem: '', securityCard: '', objektartAnders: '', crossPropertyKeys: '' });
    expect(JSON.stringify(vorgang.summary)).not.toContain('Testhersteller Alpha');
  });
});

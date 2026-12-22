import { describe, expect, it } from 'vitest';

import { ANFRAGE_FORMULAR, ANFRAGE_KLASSEN_DATEN, FORMULAR_KLASSEN, fahrzeugklasseText, type FormularKlasse } from '@/lib/fahrzeuge/anfrage-klassen';
import { LIEFERLAND } from '@/lib/kasse';
import { fehlendeFahrzeugUnterlagen } from '@/lib/server/unterlagen-pflicht';

import { leereAngabe } from '@/lib/fahrzeuge/angabe';

import {
  INITIAL,
  angabeAusDaten,
  datenAusAngabe,
  ersterOffenerSchritt,
  fehltImUnterlagenschritt,
  fahrzeugSperrSatz,
  fehltSatz,
  finGueltig,
  kontaktAus,
  leereUnterlagen,
  payloadAus,
  pflichtFuer,
  schrittGueltig,
  uploadGescheitertBei,
  uploadsAus,
  vorbelegungAus,
  vorbelegungAusReihe,
  waehlerKlasse,
  zusammenfassung,
  type FahrzeugAnfrageDaten,
} from './kern';
import { pflichtListe, pflichtPunkte, pflichtTabelle } from './pflicht';

/* Jahr fest vorgegeben, damit die Grenze 2027 unabhängig vom Testdatum gilt. */
const JAHR = 2026;

const KONTAKT: Partial<FahrzeugAnfrageDaten> = {
  vorname: 'Anna',
  nachname: 'Beispiel',
  email: 'anna@example.com',
  telefon: '06441 123456',
  plz: '35576',
  ort: 'Wetzlar',
  beschreibung: 'Zweitschlüssel gewünscht, Testangabe.',
};

const MOTORRAD: FahrzeugAnfrageDaten = { ...INITIAL, ...KONTAKT, hersteller: 'Testwerk', modell: 'TX 700', baujahr: '2019', schluessel: 'vorhanden', transponder: 'ja' };

const datei = (name: string) => ({ id: name, name });
const volleDateien = () => ({
  ...leereUnterlagen(),
  fahrzeugschein: [datei('schein.jpg')],
  ersatznachweis: [datei('nachweis.pdf')],
  typenschild: [datei('typenschild.jpg')],
  fotos: { 'schluessel-vorderseite': [datei('v.jpg')], 'schluessel-rueckseite': [datei('r.jpg')], 'schluessel-spitze': [datei('s.jpg')] },
});

describe('Klassendaten der gemeinsamen Anfrage (FA-KERN-02B)', () => {
  it('kennt jede Klasse außer dem Auto mit Adresse, Frage und Schalter', () => {
    expect(FORMULAR_KLASSEN).toEqual(['motorrad', 'roller', 'e-scooter', 'seniorenmobil', 'fahrrad', 'nicht-gefunden']);
    expect(ANFRAGE_FORMULAR.motorrad.anfrage).toBe('/motorradschluessel/anfrage');
    expect(ANFRAGE_FORMULAR.roller.anfrage).toBe('/roller-und-kleinstfahrzeuge/anfrage');
    expect(ANFRAGE_FORMULAR['e-scooter'].anfrage).toBe('/e-scooter/anfrage');
    expect(ANFRAGE_FORMULAR.seniorenmobil.anfrage).toBe('/seniorenmobile/anfrage');
    expect(ANFRAGE_FORMULAR.fahrrad.anfrage).toBe('/fahrradschluessel/anfrage');
    expect(ANFRAGE_FORMULAR['nicht-gefunden'].anfrage).toBe('/autoschluessel/fahrzeug-nicht-gefunden');
    // Neue Seiten bleiben auf noindex, bis sie freigegeben sind: Motorrad öffentlich, Roller und Fahrrad seit FA-SOFORT-05.
    expect(FORMULAR_KLASSEN.filter((k) => ANFRAGE_FORMULAR[k].indexierbar)).toEqual(['motorrad', 'roller', 'fahrrad']);
    // Katalogsuche nur für Krafträder, Chip-Frage für Motorrad, Roller und „nicht gefunden“.
    expect(FORMULAR_KLASSEN.filter((k) => ANFRAGE_FORMULAR[k].katalog === 'kraftrad')).toEqual(['motorrad', 'roller']);
    expect(FORMULAR_KLASSEN.filter((k) => ANFRAGE_FORMULAR[k].chip)).toEqual(['motorrad', 'roller', 'nicht-gefunden']);
    // „Wozu gehört der Schlüssel?“ nur dort, wo er auch zum Akku gehören kann (E-16).
    expect(FORMULAR_KLASSEN.filter((k) => ANFRAGE_FORMULAR[k].schluesselFuer)).toEqual(['e-scooter', 'seniorenmobil']);
  });

  it('nennt die Klasse für Admin und Vorgangsblatt nur bei der gemeinsamen Anfrage', () => {
    expect(fahrzeugklasseText({ quelle: 'fahrzeug-anfrage', klasse: 'e-scooter' })).toBe('E-Scooter und ähnliche Elektrofahrzeuge');
    expect(fahrzeugklasseText({ quelle: 'fahrzeug-anfrage', klasse: 'roller', roller: 'versicherungskennzeichen' })).toBe(
      'Roller, Mofa oder Moped, mit Versicherungskennzeichen',
    );
    expect(fahrzeugklasseText({ quelle: 'fahrzeug-anfrage', klasse: 'roller' })).toBe('Roller, Mofa oder Moped, mit Fahrzeugschein');
    expect(fahrzeugklasseText({ quelle: 'motorrad', klasse: 'motorrad' })).toBeNull();
    expect(fahrzeugklasseText({ quelle: 'fahrzeug-anfrage', klasse: 'lkw' })).toBeNull();
    expect(fahrzeugklasseText(null)).toBeNull();
  });
});

describe('Pflichtliste aus der Regel', () => {
  it('ist für jede Klasse genau das, was die Regel bei leerem Fall verlangt', () => {
    for (const klasse of FORMULAR_KLASSEN) {
      const tabelle = pflichtTabelle(klasse);
      expect(tabelle.zulassung.vorhanden, klasse).toEqual(
        fehlendeFahrzeugUnterlagen({ klasse, roller: klasse === 'roller' ? 'zulassung' : null, keinSchluesselMehr: false }, [], false),
      );
      // Ohne Schlüssel entfallen nur die drei Fotos.
      expect(tabelle.zulassung.keiner.some((e) => e.startsWith('schluessel-')), klasse).toBe(false);
    }
  });

  it('Auto-Klassen verlangen den Fahrzeugschein, Kleinstfahrzeuge einen Nachweis (Roller nach Wahl)', () => {
    expect(pflichtListe('motorrad', null, 'vorhanden')).toContain('fahrzeugschein');
    expect(pflichtListe('nicht-gefunden', null, 'vorhanden')).toContain('fahrzeugschein');
    expect(pflichtListe('roller', 'zulassung', 'vorhanden')).toContain('fahrzeugschein');
    expect(pflichtListe('roller', 'versicherungskennzeichen', 'vorhanden')).toEqual(expect.arrayContaining(['ersatznachweis', 'ersatznachweis-art', 'typenschild']));
    expect(pflichtListe('e-scooter', null, 'vorhanden')).toContain('typenschild');
    expect(pflichtListe('fahrrad', null, 'vorhanden')).toEqual(expect.arrayContaining(['ersatznachweis', 'schloss-angaben']));
    expect(pflichtListe('fahrrad', null, 'vorhanden')).not.toContain('typenschild');
  });

  it('nennt die Liste in Sätzen, ohne sie von Hand abzuschreiben', () => {
    expect(pflichtPunkte('motorrad', pflichtListe('motorrad', null, 'vorhanden'))).toEqual([
      'Fahrzeugschein (Zulassungsbescheinigung Teil I)',
      'Drei Fotos Ihres Schlüssels: Vorderseite, Rückseite und Spitze beziehungsweise Profil von vorne',
    ]);
    expect(pflichtPunkte('fahrrad', pflichtListe('fahrrad', null, 'vorhanden'))[0]).toBe('Ein Nachweis statt Fahrzeugschein: Kaufbeleg oder Codekarte des Schlosses');
    // Typenschild wie die Regel: Foto, FIN oder die Bestätigung „kein Typenschild“.
    expect(pflichtPunkte('e-scooter', pflichtListe('e-scooter', null, 'vorhanden'))).toContain(
      'Ein Foto des Typenschilds oder die Fahrzeug-Identifizierungsnummer. Hat Ihr Fahrzeug keines, sagen Sie es uns in der Anfrage.',
    );
  });
});

describe('Schritte', () => {
  it('prüft den Fahrzeugschritt je Klasse', () => {
    expect(schrittGueltig('motorrad', MOTORRAD, 'fahrzeug', JAHR)).toBe(true);
    expect(schrittGueltig('motorrad', { ...MOTORRAD, hersteller: ' ' }, 'fahrzeug', JAHR)).toBe(false);
    expect(schrittGueltig('motorrad', { ...MOTORRAD, modell: 'M'.repeat(81) }, 'fahrzeug', JAHR)).toBe(false);
    expect(schrittGueltig('motorrad', { ...MOTORRAD, baujahr: '' }, 'fahrzeug', JAHR)).toBe(false);
    expect(schrittGueltig('motorrad', { ...MOTORRAD, baujahr: '2027' }, 'fahrzeug', JAHR)).toBe(true);
    expect(schrittGueltig('motorrad', { ...MOTORRAD, baujahr: '2028' }, 'fahrzeug', JAHR)).toBe(false);
    // Roller: die Wahl Fahrzeugschein oder Versicherungskennzeichen ist Pflicht, das Baujahr freiwillig.
    expect(schrittGueltig('roller', { ...MOTORRAD, baujahr: '' }, 'fahrzeug', JAHR)).toBe(false);
    expect(schrittGueltig('roller', { ...MOTORRAD, baujahr: '', roller: 'versicherungskennzeichen' }, 'fahrzeug', JAHR)).toBe(true);
    expect(schrittGueltig('roller', { ...MOTORRAD, baujahr: '19', roller: 'zulassung' }, 'fahrzeug', JAHR)).toBe(false);
    // Fahrrad: Hersteller und Schlüsselnummer des Schlosses.
    expect(schrittGueltig('fahrrad', INITIAL, 'fahrzeug', JAHR)).toBe(false);
    expect(schrittGueltig('fahrrad', { ...INITIAL, schlossHersteller: 'Testschloss', schluesselnummer: 'K 1' }, 'fahrzeug', JAHR)).toBe(true);
    // Nicht gefunden: Marke, Modell, Baujahr.
    expect(schrittGueltig('nicht-gefunden', { ...INITIAL, hersteller: 'Testmarke', modell: 'X' }, 'fahrzeug', JAHR)).toBe(false);
    expect(schrittGueltig('nicht-gefunden', { ...INITIAL, hersteller: 'Testmarke', modell: 'X', baujahr: '2001' }, 'fahrzeug', JAHR)).toBe(true);
  });

  it('verlangt die Angabe zum Schlüssel und, wo gefragt, zum Chip', () => {
    expect(schrittGueltig('motorrad', { ...MOTORRAD, schluessel: '' }, 'schluessel')).toBe(false);
    expect(schrittGueltig('motorrad', { ...MOTORRAD, transponder: '' }, 'schluessel')).toBe(false);
    expect(schrittGueltig('e-scooter', { ...MOTORRAD, transponder: '' }, 'schluessel')).toBe(true);
  });

  it.each(FORMULAR_KLASSEN)('%s: Die Beschreibung ist freiwillig, nur die Obergrenze zählt (REQ-09)', (klasse) => {
    const mit = (beschreibung: string) => ({ ...MOTORRAD, beschreibung });
    for (const text of ['', '   ', 'x', 'x'.repeat(2000)]) expect(schrittGueltig(klasse, mit(text), 'beschreibung'), `${text.length} Zeichen`).toBe(true);
    expect(schrittGueltig(klasse, mit('x'.repeat(2001)), 'beschreibung')).toBe(false);
    // Leer steht im Vorgang nie als leere Zeile.
    const zeile = zusammenfassung(klasse, mit('  '))[0].rows.find((z) => z.label === 'Ihr Anliegen');
    expect(zeile?.value).toBe('kein Anliegen angegeben');
    expect(payloadAus(klasse, mit('  ')).beschreibung).toBe('');
  });

  it('verlangt den Kontakt', () => {
    expect(schrittGueltig('motorrad', MOTORRAD, 'kontakt')).toBe(true);
    expect(schrittGueltig('motorrad', { ...MOTORRAD, vorname: 'A', nachname: 'B' }, 'kontakt')).toBe(true);
    expect(schrittGueltig('motorrad', { ...MOTORRAD, nachname: ' ' }, 'kontakt')).toBe(false);
    expect(schrittGueltig('motorrad', { ...MOTORRAD, email: 'anna' }, 'kontakt')).toBe(false);
    expect(schrittGueltig('motorrad', { ...MOTORRAD, plz: '123' }, 'kontakt')).toBe(false);
  });

  it('sperrt den Unterlagenschritt, bis jede Pflichtunterlage da ist, und sagt verständlich, was fehlt', () => {
    const pflicht = pflichtFuer(pflichtTabelle('motorrad'), MOTORRAD);
    const leer = leereUnterlagen();
    const fehlt = fehltImUnterlagenschritt('motorrad', pflicht, MOTORRAD, leer);
    expect(fehlt).toEqual(['fahrzeugschein', 'schluessel-vorderseite', 'schluessel-rueckseite', 'schluessel-spitze']);
    expect(fehltSatz(['fahrzeugschein'])).toBe('Es fehlt noch der Fahrzeugschein.');
    expect(fehltImUnterlagenschritt('motorrad', pflicht, MOTORRAD, volleDateien())).toEqual([]);
    // Ohne Schlüssel: nur noch der Fahrzeugschein.
    const ohne = { ...MOTORRAD, schluessel: 'keiner' as const };
    expect(fehltImUnterlagenschritt('motorrad', pflichtFuer(pflichtTabelle('motorrad'), ohne), ohne, leer)).toEqual(['fahrzeugschein']);
    expect(ersterOffenerSchritt('motorrad', pflicht, MOTORRAD, leer, JAHR)).toBe('unterlagen');
    expect(ersterOffenerSchritt('motorrad', pflicht, MOTORRAD, volleDateien(), JAHR)).toBeNull();
  });

  it('erkennt beim Typenschild Foto, FIN oder die Bestätigung „kein Typenschild“', () => {
    const daten = { ...MOTORRAD, ersatznachweis: 'kaufbeleg' as const };
    const pflicht = pflichtFuer(pflichtTabelle('e-scooter'), daten);
    const ohneSchild = { ...volleDateien(), typenschild: [] };
    expect(fehltImUnterlagenschritt('e-scooter', pflicht, daten, ohneSchild)).toEqual(['typenschild']);
    expect(fehltImUnterlagenschritt('e-scooter', pflicht, { ...daten, fin: 'WVWZZZ1JZXW000001' }, ohneSchild)).toEqual([]);
    expect(fehltImUnterlagenschritt('e-scooter', pflicht, { ...daten, keinTypenschild: true }, ohneSchild)).toEqual([]);
    // Eine Codekarte gilt nur beim Fahrrad.
    expect(fehltImUnterlagenschritt('e-scooter', pflicht, { ...daten, ersatznachweis: 'codekarte' }, volleDateien())).toEqual(['ersatznachweis-art']);
  });

  // FA-QA-01-UPLOAD: Ein gescheiterter Upload zählt nicht als Unterlage; „Weiter“ bleibt gesperrt.
  it('zählt einen gescheiterten Upload nicht als Unterlage und nennt den Grund', () => {
    const pflicht = pflichtFuer(pflichtTabelle('motorrad'), MOTORRAD);
    const gescheitert = { ...volleDateien(), fahrzeugschein: [{ ...datei('schein.jpg'), status: 'fehler' as const }] };
    const fehlt = fehltImUnterlagenschritt('motorrad', pflicht, MOTORRAD, gescheitert);
    expect(fehlt).toEqual(['fahrzeugschein']);
    expect(uploadGescheitertBei(fehlt, gescheitert)).toBe(true);
    expect(ersterOffenerSchritt('motorrad', pflicht, MOTORRAD, gescheitert, JAHR)).toBe('unterlagen');
    // Leeres Feld: Es fehlt etwas, aber nicht wegen eines Uploads.
    expect(uploadGescheitertBei(['fahrzeugschein'], { ...volleDateien(), fahrzeugschein: [] })).toBe(false);
    // Läuft der Upload noch, oder nimmt der Server gerade keine Dateien an (503), zählt die Datei wie bisher.
    const laedt = { ...volleDateien(), fahrzeugschein: [{ ...datei('schein.jpg'), status: 'laedt' as const }] };
    expect(fehltImUnterlagenschritt('motorrad', pflicht, MOTORRAD, laedt)).toEqual([]);
    const ohneAblage = { ...volleDateien(), fahrzeugschein: [{ ...datei('schein.jpg'), status: 'fehler' as const, ohneAblage: true }] };
    expect(fehltImUnterlagenschritt('motorrad', pflicht, MOTORRAD, ohneAblage)).toEqual([]);
    // Schlüsselfoto und Typenschild folgen derselben Regel; FIN oder Bestätigung ersetzen das Typenschild weiter.
    const fotoFehler = { ...volleDateien(), fotos: { ...volleDateien().fotos, 'schluessel-spitze': [{ ...datei('s.jpg'), status: 'fehler' as const }] } };
    expect(fehltImUnterlagenschritt('motorrad', pflicht, MOTORRAD, fotoFehler)).toEqual(['schluessel-spitze']);
    const daten = { ...MOTORRAD, ersatznachweis: 'kaufbeleg' as const };
    const schildFehler = { ...volleDateien(), typenschild: [{ ...datei('typenschild.jpg'), status: 'fehler' as const }] };
    const pflichtRoller = pflichtFuer(pflichtTabelle('e-scooter'), daten);
    expect(fehltImUnterlagenschritt('e-scooter', pflichtRoller, daten, schildFehler)).toEqual(['typenschild']);
    expect(fehltImUnterlagenschritt('e-scooter', pflichtRoller, { ...daten, keinTypenschild: true }, schildFehler)).toEqual([]);
  });

  it('prüft die FIN wie der Server (17 Zeichen ohne I, O und Q)', () => {
    for (const [fin, gueltig] of [
      ['WVWZZZ1JZXW000001', true],
      ['wvwzzz1jzxw000001', true],
      ['ABCDE', false],
      ['WVWZZZ1JZXW00000', false],
      ['WVWZZZ1JZXW0000011', false],
      ['WVWZZZ1JZXO000001', false],
    ] as const) {
      expect(finGueltig(fin), fin).toBe(gueltig);
      const serverFehlt = fehlendeFahrzeugUnterlagen({ klasse: 'e-scooter', keinSchluesselMehr: true, ersatznachweis: 'kaufbeleg', fin }, [], false);
      expect(serverFehlt.includes('typenschild'), fin).toBe(!gueltig);
    }
  });
});

describe('Absenden', () => {
  it('trägt Quelle und Klasse und nur, was im Fall gefragt wurde', () => {
    expect(payloadAus('motorrad', MOTORRAD)).toEqual({
      quelle: 'fahrzeug-anfrage',
      klasse: 'motorrad',
      hersteller: 'Testwerk',
      modell: 'TX 700',
      baujahr: 2019,
      transponder: 'ja',
      beschreibung: 'Zweitschlüssel gewünscht, Testangabe.',
      keinSchluesselMehr: false,
    });
    const roller = payloadAus('roller', { ...MOTORRAD, roller: 'versicherungskennzeichen', ersatznachweis: 'kaufbeleg', fin: ' wvwzzz1jzxw000001 ' });
    expect(roller).toMatchObject({ klasse: 'roller', roller: 'versicherungskennzeichen', ersatznachweis: 'kaufbeleg', fin: 'WVWZZZ1JZXW000001' });
    // Zugelassener Roller: kein Ersatznachweis in der Nutzlast.
    expect(payloadAus('roller', { ...MOTORRAD, roller: 'zulassung', ersatznachweis: 'kaufbeleg' })).not.toHaveProperty('ersatznachweis');
    expect(payloadAus('fahrrad', { ...INITIAL, schlossHersteller: ' Testschloss ', schluesselnummer: 'K 1', schluessel: 'keiner' })).toMatchObject({
      klasse: 'fahrrad',
      schlossHersteller: 'Testschloss',
      schluesselnummer: 'K 1',
      keinSchluesselMehr: true,
    });
  });

  it('nimmt „Wozu gehört der Schlüssel?“ freiwillig auf, nur bei E-Scooter und Seniorenmobil (E-16)', () => {
    const zeile = (klasse: FormularKlasse, daten: FahrzeugAnfrageDaten) =>
      zusammenfassung(klasse, daten).flatMap((a) => a.rows).find((r) => r.label === 'Schlüssel gehört zu')?.value;
    for (const klasse of ['e-scooter', 'seniorenmobil'] as const) {
      const mit: FahrzeugAnfrageDaten = { ...MOTORRAD, schluesselFuer: 'akku' };
      expect(payloadAus(klasse, mit)).toMatchObject({ schluesselFuer: 'akku' });
      expect(zeile(klasse, mit)).toBe('Akku');
      // Ohne Angabe: Der Schritt bleibt gültig, die Nutzlast ohne Feld, die Zusammenfassung sagt es.
      expect(schrittGueltig(klasse, { ...MOTORRAD, transponder: '' }, 'schluessel')).toBe(true);
      expect(payloadAus(klasse, MOTORRAD)).not.toHaveProperty('schluesselFuer');
      expect(zeile(klasse, MOTORRAD)).toBe('keine Angabe');
    }
    expect(payloadAus('motorrad', { ...MOTORRAD, schluesselFuer: 'akku' })).not.toHaveProperty('schluesselFuer');
    expect(zeile('motorrad', { ...MOTORRAD, schluesselFuer: 'akku' })).toBeUndefined();
  });

  it('schickt nur die Dateien der Pflichtliste, je mit Kategorie und Steckplatz', () => {
    const alsUpload = (d: { name: string }, category: string, steckplatz?: string) => ({ fileName: d.name, sizeBytes: 1, mimeType: 'image/jpeg', category, steckplatz }) as never;
    const motorrad = uploadsAus(pflichtFuer(pflichtTabelle('motorrad'), MOTORRAD), volleDateien(), alsUpload) as Array<{ category: string; steckplatz: string }>;
    expect(motorrad.map((u) => `${u.category}:${u.steckplatz}`)).toEqual([
      'fahrzeugschein:fahrzeugschein',
      'schluesselfoto:schluessel-vorderseite',
      'schluesselfoto:schluessel-rueckseite',
      'schluesselfoto:schluessel-spitze',
    ]);
    const scooter = uploadsAus(pflichtFuer(pflichtTabelle('e-scooter'), { roller: '', schluessel: 'keiner' }), volleDateien(), alsUpload) as Array<{ category: string; steckplatz: string }>;
    expect(scooter.map((u) => `${u.category}:${u.steckplatz}`)).toEqual(['dokument:ersatznachweis', 'dokument:typenschild']);
  });

  it('nennt den Namen mit Anrede, „Divers“ nie davor (REQ-58)', () => {
    const name = (anrede: string) => zusammenfassung('motorrad', { ...MOTORRAD, anrede })[1].rows.find((z) => z.label === 'Name')?.value;
    expect(name('Frau')).toBe('Frau Anna Beispiel');
    expect(name('Divers')).toBe('Anna Beispiel');
    expect(kontaktAus({ ...MOTORRAD, anrede: 'Divers' }).salutation).toBe('Divers');
  });

  it('fasst Klasse, Fahrzeug und Kontakt zusammen', () => {
    const [fahrzeug, kontakt] = zusammenfassung('motorrad', MOTORRAD);
    expect(fahrzeug.title).toBe('Motorrad');
    expect(fahrzeug.rows[0]).toEqual({ label: 'Fahrzeugklasse', value: 'Motorrad' });
    expect(fahrzeug.rows).toContainEqual({ label: 'Chip im Schlüssel', value: 'mit Chip' });
    expect(kontakt.rows).toContainEqual({ label: 'Versandland', value: LIEFERLAND });
    expect(kontaktAus(MOTORRAD)).toMatchObject({ firstName: 'Anna', country: LIEFERLAND });
    const [schloss] = zusammenfassung('fahrrad', { ...INITIAL, schlossHersteller: 'Testschloss', schluesselnummer: 'K 1', ersatznachweis: 'codekarte' });
    expect(schloss.rows).toContainEqual({ label: 'Schlüsselnummer', value: 'K 1' });
    expect(schloss.rows).toContainEqual({ label: 'Art des Nachweises', value: 'Codekarte des Schlosses' });
    expect(ANFRAGE_KLASSEN_DATEN.fahrrad.typenschild).toBe(false);
    expect(schloss.rows.some((r) => r.label === 'Typenschild')).toBe(false);
  });

  it('belegt „nicht gefunden“ aus der Suche vor, bereinigt und gekürzt', () => {
    expect(vorbelegungAus({ marke: 'Alfa Romeo', modell: 'Giulia' })).toEqual({ hersteller: 'Alfa Romeo', modell: 'Giulia' });
    expect(vorbelegungAus({ fahrzeug: 'Dacia Sandero Stepway' })).toEqual({ hersteller: 'Dacia', modell: 'Sandero Stepway' });
    expect(vorbelegungAus({ fahrzeug: '<script>x</script>' })).toEqual({ hersteller: 'scriptx/script', modell: '' });
    expect(vorbelegungAus({ marke: 'x'.repeat(100) }).hersteller).toHaveLength(60);
    expect(vorbelegungAus({})).toEqual({ hersteller: '', modell: '' });
  });
});

describe('Auswahl aus der Fahrzeugliste (FA-FAHRZEUGDB)', () => {
  /* Erfundenes Fahrzeug und erfundener Typschlüssel (G4). */
  const daten: FahrzeugAnfrageDaten = {
    ...INITIAL,
    ...KONTAKT,
    hersteller: 'Testmarke',
    modell: 'Testwagen',
    baujahr: '2016',
    schluessel: 'vorhanden',
    generation: 'Testwagen II',
    motor: '110|D|0|0',
    typschluessel: 'ZZ1',
    motorisierung: '110 kW (150 PS), Diesel, Typschlüssel ZZ1 (Testwagen)',
  };

  it('übergibt Generation, Motorisierung und Typschlüssel nur im Formular mit Liste', () => {
    const zeilen = zusammenfassung('nicht-gefunden', daten).flatMap((a) => a.rows);
    expect(zeilen).toContainEqual({ label: 'Generation', value: 'Testwagen II' });
    expect(zeilen).toContainEqual({ label: 'Motorisierung', value: daten.motorisierung });
    expect(payloadAus('nicht-gefunden', daten)).toMatchObject({ generation: 'Testwagen II', motorisierung: daten.motorisierung, typschluessel: 'ZZ1' });
    const motorrad = payloadAus('motorrad', daten);
    expect(motorrad).not.toHaveProperty('typschluessel');
    expect(motorrad).not.toHaveProperty('generation');
  });

  it('nimmt nur einen Typschlüssel in der Form des KBA', () => {
    expect(payloadAus('nicht-gefunden', { ...daten, typschluessel: 'zz1<' })).not.toHaveProperty('typschluessel');
    expect(String(payloadAus('nicht-gefunden', { ...daten, motorisierung: 'x'.repeat(300) }).motorisierung)).toHaveLength(200);
  });
});

describe('Fahrzeugwähler in den Anfragen (A-119)', () => {
  /* Erfundener Katalog (G4). */
  const KATALOG = [
    { id: 'testwerk-tx-700', klasse: 'kraftrad' as const, marke: 'Testwerk', reihe: 'TX 700', sichtbar: true },
    { id: 'testmarke-testwagen', klasse: 'pkw' as const, marke: 'Testmarke', reihe: 'Testwagen', sichtbar: true },
    { id: 'testmarke-alt', marke: 'Testmarke', reihe: 'Alt', sichtbar: false },
  ];

  it('Krafträder für Motorrad und Roller, Pkw für „nicht gefunden“, sonst kein Wähler', () => {
    expect(waehlerKlasse('motorrad')).toBe('kraftrad');
    expect(waehlerKlasse('roller')).toBe('kraftrad');
    expect(waehlerKlasse('nicht-gefunden')).toBe('pkw');
    for (const klasse of ['fahrrad', 'e-scooter', 'seniorenmobil'] as const) expect(waehlerKlasse(klasse), klasse).toBeNull();
  });

  it('Angabe und Daten passen hin und zurück; Hersteller und Modell werden auf die Grenzen der Klasse gekürzt', () => {
    const daten = { ...MOTORRAD, fahrzeugreihe: 'testwerk-tx-700' };
    const angabe = angabeAusDaten('motorrad', daten);
    expect(angabe).toMatchObject({ klasse: 'kraftrad', reiheId: 'testwerk-tx-700', marke: 'Testwerk', reihe: 'TX 700', baujahr: '2019', frei: false });
    expect(datenAusAngabe('motorrad', angabe)).toMatchObject({ fahrzeugreihe: 'testwerk-tx-700', fahrzeugFrei: false, hersteller: 'Testwerk', modell: 'TX 700' });
    // Das Baujahr bleibt beim eigenen Feld des Formulars.
    expect(datenAusAngabe('motorrad', angabe)).not.toHaveProperty('baujahr');
    const lang = datenAusAngabe('nicht-gefunden', { ...leereAngabe('pkw'), marke: 'M'.repeat(90), reihe: 'R'.repeat(120) });
    expect(lang.hersteller).toHaveLength(ANFRAGE_FORMULAR['nicht-gefunden'].hersteller?.max ?? 0);
    expect(lang.modell).toHaveLength(ANFRAGE_FORMULAR['nicht-gefunden'].modell?.max ?? 0);
  });

  it('Kennung der Reihe und „nicht in der Liste“ gehen in die Nutzlast, nur in Klassen mit Wähler', () => {
    expect(payloadAus('motorrad', { ...MOTORRAD, fahrzeugreihe: 'testwerk-tx-700' })).toMatchObject({ fahrzeugreihe: 'testwerk-tx-700' });
    expect(payloadAus('motorrad', { ...MOTORRAD, fahrzeugFrei: true })).toMatchObject({ nichtInDerListe: true });
    expect(payloadAus('motorrad', { ...MOTORRAD, fahrzeugFrei: true })).not.toHaveProperty('fahrzeugreihe');
    expect(payloadAus('motorrad', MOTORRAD)).not.toHaveProperty('fahrzeugreihe');
    expect(payloadAus('motorrad', MOTORRAD)).not.toHaveProperty('nichtInDerListe');
    expect(payloadAus('fahrrad', { ...MOTORRAD, fahrzeugreihe: 'testwerk-tx-700', fahrzeugFrei: true })).not.toHaveProperty('fahrzeugreihe');
    expect(payloadAus('fahrrad', { ...MOTORRAD, fahrzeugFrei: true })).not.toHaveProperty('nichtInDerListe');
  });

  it('die Zusammenfassung nennt die Fahrzeugliste; Krafträder ohne Generation und Motorisierung', () => {
    const zeilen = zusammenfassung('motorrad', { ...MOTORRAD, fahrzeugreihe: 'testwerk-tx-700', generation: 'alt', motorisierung: 'alt' }).flatMap((a) => a.rows);
    expect(zeilen).toContainEqual({ label: 'Fahrzeugliste', value: 'gewählt, Kennung testwerk-tx-700' });
    expect(zeilen.map((z) => z.label)).not.toContain('Generation');
    expect(zeilen.map((z) => z.label)).not.toContain('Motorisierung');
    const frei = zusammenfassung('nicht-gefunden', { ...MOTORRAD, fahrzeugFrei: true }).flatMap((a) => a.rows);
    expect(frei).toContainEqual({ label: 'Fahrzeugliste', value: 'nicht in der Liste, selbst eingetragen' });
  });

  it('belegt aus ?reihe= nur mit einer sichtbaren Reihe der eigenen Klasse vor; der Katalog wird nur bei gültiger Form gelesen', async () => {
    let abrufe = 0;
    const laden = async () => {
      abrufe += 1;
      return KATALOG;
    };
    expect(await vorbelegungAusReihe('testwerk-tx-700', 'kraftrad', laden)).toEqual({ hersteller: 'Testwerk', modell: 'TX 700', fahrzeugreihe: 'testwerk-tx-700' });
    expect(await vorbelegungAusReihe(['testmarke-testwagen', 'x'], 'pkw', laden)).toEqual({ hersteller: 'Testmarke', modell: 'Testwagen', fahrzeugreihe: 'testmarke-testwagen' });
    expect(await vorbelegungAusReihe('testmarke-testwagen', 'kraftrad', laden)).toBeNull();
    expect(await vorbelegungAusReihe('testmarke-alt', 'pkw', laden)).toBeNull();
    expect(await vorbelegungAusReihe('unbekannt', 'pkw', laden)).toBeNull();
    expect(abrufe).toBe(5);
    for (const wert of [undefined, '', 'Test Wagen', '../x', '<b>', 'a'.repeat(121), 7]) {
      expect(await vorbelegungAusReihe(wert, 'pkw', laden), String(wert)).toBeNull();
    }
    expect(abrufe).toBe(5);
  });

  it('die Pflicht der Unterlagen hängt nicht an der Fahrzeugwahl (R13)', () => {
    const tabelle = pflichtTabelle('motorrad');
    const gewaehlt: FahrzeugAnfrageDaten = { ...MOTORRAD, fahrzeugreihe: 'testwerk-tx-700' };
    const frei: FahrzeugAnfrageDaten = { ...MOTORRAD, fahrzeugFrei: true };
    expect(pflichtFuer(tabelle, gewaehlt)).toEqual(pflichtFuer(tabelle, MOTORRAD));
    expect(pflichtFuer(tabelle, frei)).toEqual(pflichtFuer(tabelle, MOTORRAD));
    expect(pflichtFuer(tabelle, gewaehlt)).toContain('fahrzeugschein');
  });
});

describe('Sperrhinweis im Fahrzeugschritt (A-177)', () => {
  it('zählt mit „und“ vor dem letzten Glied auf und nennt keine Längengrenzen', () => {
    expect(fahrzeugSperrSatz(['Hersteller', 'Modell oder Typ', 'ein Baujahr mit vier Ziffern'], false)).toBe(
      'Bitte tragen Sie Hersteller, Modell oder Typ und ein Baujahr mit vier Ziffern ein.',
    );
    expect(fahrzeugSperrSatz(['Hersteller und Schlüsselnummer des Schlosses'], false)).toBe(
      'Bitte tragen Sie Hersteller und Schlüsselnummer des Schlosses ein.',
    );
  });

  it('fragt den Fahrzeugschein mit eigenem Verb ab, nicht als Eintrag', () => {
    expect(fahrzeugSperrSatz(['Hersteller', 'Modell oder Typ'], true)).toBe(
      'Bitte tragen Sie Hersteller und Modell oder Typ ein und sagen Sie uns, ob Ihr Fahrzeug einen Fahrzeugschein hat.',
    );
    expect(fahrzeugSperrSatz([], true)).toBe('Bitte sagen Sie uns, ob Ihr Fahrzeug einen Fahrzeugschein hat.');
    expect(fahrzeugSperrSatz([], false)).toBe('');
  });
});

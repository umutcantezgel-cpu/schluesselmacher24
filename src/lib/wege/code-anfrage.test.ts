import { describe, expect, it } from 'vitest';

import { ANDERER_HERSTELLER } from '@/lib/schluessel-hersteller';

import {
  CODE_ANFRAGE_HOECHSTENS,
  CODE_ANFRAGE_PFAD,
  CODE_ANFRAGE_THEMENTEXT,
  codeAnfrageAbschnitt,
  codeAnfragePfad,
  codeAnfragePruefen,
  codeAnfrageUploadKategorie,
  mitGeprueftemCode,
  ohneCodeFelder,
  vorbelegungAusAdresse,
  vorbelegungSchloss,
} from './code-anfrage';

/** Früheres gemeinsames Feld „Hersteller oder Schloss“; solche Vorgänge bleiben gültig und lesbar. */
const gueltig = { schloss: 'Briefkastenanlage, Hersteller unbekannt', code: 'B 1042', stueckzahl: 2, berechtigt: true };

describe('Code anfragen (FA-11-17)', () => {
  it('führt in die allgemeine Anfrage mit dem Thema Schlüssel nach Code', () => {
    expect(CODE_ANFRAGE_PFAD).toBe('/service-und-termin/anfrage?thema=schluessel-nach-code');
    expect(codeAnfragePfad()).toBe(CODE_ANFRAGE_PFAD);
    expect(codeAnfragePfad({ code: ' A 12/3 ', schloss: 'Möbelschloss' })).toBe(
      '/service-und-termin/anfrage?thema=schluessel-nach-code&code=A%2012%2F3&schloss=M%C3%B6belschloss',
    );
  });

  it('nimmt aus der Adresse nur einfache Zeichen und kürzt', () => {
    expect(vorbelegungAusAdresse('PZ-104<script>', 40)).toBe('PZ-104script');
    expect(vorbelegungAusAdresse('  A   1  ', 40)).toBe('A 1');
    expect(vorbelegungAusAdresse('1234567890', 4)).toBe('1234');
    expect(vorbelegungAusAdresse(['x'], 4)).toBe('');
  });

  it('verlangt Schloss, Code, Stückzahl und die Berechtigung (R13)', () => {
    expect(codeAnfragePruefen(gueltig)).toEqual({ schloss: 'Briefkastenanlage, Hersteller unbekannt', code: 'B 1042', stueckzahl: 2 });
    expect(codeAnfragePruefen({ ...gueltig, stueckzahl: '3' })?.stueckzahl).toBe(3);
    for (const falsch of [
      { schloss: '' },
      { schloss: 'x' },
      { schloss: 'x'.repeat(121) },
      { code: '' },
      { code: '   ' },
      { code: 'A'.repeat(41) },
      { code: 'A\nB' },
      { stueckzahl: 0 },
      { stueckzahl: 1.5 },
      { stueckzahl: CODE_ANFRAGE_HOECHSTENS + 1 },
      { stueckzahl: 'viele' },
      { berechtigt: false },
      { berechtigt: 'ja' },
    ]) {
      expect(codeAnfragePruefen({ ...gueltig, ...falsch }), JSON.stringify(falsch)).toBeNull();
    }
  });

  it('lädt Fotos der Code-Anfrage als Schlüsselfoto hoch, alles andere als Dokument (Frist der Datei)', () => {
    expect(codeAnfrageUploadKategorie('schluessel-nach-code')).toBe('schluesselfoto');
    expect(codeAnfrageUploadKategorie('autoschluessel')).toBe('dokument');
    expect(codeAnfrageUploadKategorie('')).toBe('dokument');
  });

  it('baut den Abschnitt „Code“ aus den geprüften Angaben und verwirft den aus dem Browser', () => {
    expect(codeAnfrageAbschnitt({ schloss: ' ', code: '', stueckzahl: 1, berechtigt: false }).rows.map((z) => z.value)).toEqual([
      '—',
      '—',
      '1',
      'nicht bestätigt',
    ]);
    const browser = [
      { title: 'Code', rows: [{ label: 'Code wie aufgedruckt', value: 'FALSCH' }] },
      { title: 'Kontakt', rows: [{ label: 'Name', value: 'Erika Muster' }] },
    ];
    const ergebnis = mitGeprueftemCode(browser, { schloss: 'Möbelschloss', code: 'A12', stueckzahl: 3 });
    expect(ergebnis.filter((a) => a.title === 'Code')).toHaveLength(1);
    expect(ergebnis[0].rows).toEqual([
      { label: 'Hersteller oder Schloss', value: 'Möbelschloss' },
      { label: 'Code wie aufgedruckt', value: 'A12' },
      { label: 'Stückzahl', value: '3' },
      { label: 'Berechtigung', value: 'bestätigt' },
    ]);
    expect(ergebnis[1]).toEqual(browser[1]);
  });

  it('lässt die Felder der Code-Anfrage bei anderen Themen weg', () => {
    const rest = ohneCodeFelder({ thema: 'autoschluessel', beschreibung: 'x', schloss: '', code: '', stueckzahl: 1, berechtigt: false });
    expect(rest).toEqual({ thema: 'autoschluessel', beschreibung: 'x' });
  });

  it('beschreibt das Thema in der Themenwahl ohne Bestellversprechen', () => {
    expect(CODE_ANFRAGE_THEMENTEXT).not.toMatch(/bestell/i);
  });
});

describe('Hersteller und System statt eines gemeinsamen Feldes (REQ-14, REQ-15)', () => {
  const neu = { hersteller: 'WILKA', herstellerAngabe: '', system: '3600', code: 'B 1042', stueckzahl: 2, berechtigt: true };

  it('prüft Hersteller als Pflicht, System und Name als freiwillig', () => {
    expect(codeAnfragePruefen(neu)).toEqual({ hersteller: 'WILKA', herstellerAngabe: '', system: '3600', code: 'B 1042', stueckzahl: 2 });
    expect(codeAnfragePruefen({ ...neu, system: undefined, herstellerAngabe: undefined })).toMatchObject({ system: '', herstellerAngabe: '' });
    expect(codeAnfragePruefen({ ...neu, hersteller: ANDERER_HERSTELLER })?.hersteller).toBe(ANDERER_HERSTELLER);
    expect(codeAnfragePruefen({ ...neu, system: ' BKS \n PZ 88 ' })?.system).toBe('BKS PZ 88');
    for (const falsch of [
      { hersteller: '' },
      { hersteller: ' ' },
      { hersteller: 'x' },
      { hersteller: null },
      { hersteller: 'x'.repeat(61) },
      { hersteller: ANDERER_HERSTELLER, herstellerAngabe: 'x'.repeat(61) },
      { system: 'x'.repeat(81) },
      { berechtigt: false },
    ]) {
      expect(codeAnfragePruefen({ ...neu, ...falsch }), JSON.stringify(falsch)).toBeNull();
    }
  });

  it('das frühere Feld ersetzt den Hersteller nicht, wenn das neue leer mitkommt', () => {
    expect(codeAnfragePruefen({ ...neu, hersteller: '', schloss: 'Möbelschloss' })).toBeNull();
  });

  it('übernimmt den freien Namen nur bei „Anderer Hersteller oder unbekannt“', () => {
    expect(codeAnfragePruefen({ ...neu, herstellerAngabe: 'Muster' })?.herstellerAngabe).toBe('');
    expect(codeAnfragePruefen({ ...neu, hersteller: ANDERER_HERSTELLER, herstellerAngabe: ' Muster ' })?.herstellerAngabe).toBe('Muster');
  });

  it('zeigt beide Angaben in der Zusammenfassung getrennt', () => {
    const zeilen = (angaben: object) => codeAnfrageAbschnitt({ ...neu, ...angaben }).rows.slice(0, 2);
    expect(zeilen({})).toEqual([
      { label: 'Hersteller', value: 'WILKA' },
      { label: 'System', value: '3600' },
    ]);
    expect(zeilen({ hersteller: '', system: ' ' }).map((z) => z.value)).toEqual(['—', 'keine Angabe']);
    expect(zeilen({ hersteller: ANDERER_HERSTELLER })[0].value).toBe(ANDERER_HERSTELLER);
    expect(zeilen({ hersteller: ANDERER_HERSTELLER, herstellerAngabe: 'Muster' })[0].value).toBe('Anderer Hersteller: Muster');
    // Der geprüfte Abschnitt des Servers (Vorgang, Mail, PDF) trägt dieselben Zeilen.
    expect(mitGeprueftemCode([], codeAnfragePruefen(neu)!)[0]).toEqual(codeAnfrageAbschnitt(neu));
  });

  it('nimmt die Antwort zur Sicherungskarte nur aus der Werteliste und zeigt sie in der Zusammenfassung (REQ-18)', () => {
    expect(codeAnfragePruefen({ ...neu, sicherungskarte: 'ja' })?.sicherungskarte).toBe('ja');
    for (const wert of ['', 'vielleicht', true, undefined]) expect(codeAnfragePruefen({ ...neu, sicherungskarte: wert })?.sicherungskarte, String(wert)).toBeUndefined();
    const abschnitt = codeAnfrageAbschnitt({ ...neu, sicherungskarte: 'unklar' });
    expect(abschnitt.rows.at(-1)).toEqual({ label: 'Sicherungskarte', value: 'unklar, bitte prüfen' });
    expect(codeAnfrageAbschnitt({ ...neu, sicherungskarte: '' }).rows.map((z) => z.label)).not.toContain('Sicherungskarte');
    expect(ohneCodeFelder({ thema: 'autoschluessel', sicherungskarte: 'ja' })).toEqual({ thema: 'autoschluessel' });
  });

  it('wählt den Hersteller aus der Adresse vor und zeigt alles andere in der Beschreibung', () => {
    expect(vorbelegungSchloss()).toEqual({ hersteller: '', beschreibung: '' });
    expect(vorbelegungSchloss('BURG-WÄCHTER')).toEqual({ hersteller: 'BURG-WÄCHTER', beschreibung: '' });
    expect(vorbelegungSchloss('BKS PZ 88')).toEqual({ hersteller: 'BKS', beschreibung: 'Es geht um: BKS PZ 88.' });
    expect(vorbelegungSchloss('Schließung mit Sicherungskarte')).toEqual({
      hersteller: '',
      beschreibung: 'Es geht um: Schließung mit Sicherungskarte.',
    });
  });

  it('lässt Hersteller und System bei anderen Themen weg', () => {
    expect(ohneCodeFelder({ thema: 'autoschluessel', ...neu })).toEqual({ thema: 'autoschluessel' });
  });
});

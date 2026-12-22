import fs from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { LEERE_SCHLUESSELFOTOS, schluesselfotosVollstaendig, type SchluesselFotos } from '@/components/autoschluessel/schluessel-fotos';
import type { PickedFile } from '@/components/forms/photo-upload';

/*
 * FA-QA-01-UPLOAD: Jede Pflichtprüfung an Upload-Feldern zählt nach derselben Regel (upload-stand.ts). Ein
 * gescheiterter Upload öffnet weder „Weiter“ noch das Absenden, und der Hinweis am gesperrten Schritt sagt
 * dann, warum. Formulare ohne eigene reine Prüfung werden an ihrer Quelle geprüft, wie im Sammeltest
 * formulare-bedienbarkeit.test.ts; die Regel selbst prüft upload-stand.test.ts.
 */

const wurzel = path.resolve(__dirname, '../../..');
const lies = (datei: string) => fs.readFileSync(path.join(wurzel, datei), 'utf8');

function datei(id: string, extra: Partial<PickedFile> = {}): PickedFile {
  return { id, name: `${id}.jpg`, sizeBytes: 1000, mimeType: 'image/jpeg', previewUrl: `blob:${id}`, ...extra };
}

describe('Gehäuse-Anfrage und gemeinsame Schlüsselfotos', () => {
  const alle: SchluesselFotos = {
    'schluessel-vorderseite': [datei('v', { status: 'fertig' })],
    'schluessel-rueckseite': [datei('r', { status: 'fertig' })],
    'schluessel-spitze': [datei('s', { status: 'laedt' })],
  };

  it('zählt ein gescheitertes Schlüsselfoto nicht als belegten Steckplatz', () => {
    expect(schluesselfotosVollstaendig(LEERE_SCHLUESSELFOTOS)).toBe(false);
    expect(schluesselfotosVollstaendig(alle)).toBe(true);
    expect(schluesselfotosVollstaendig({ ...alle, 'schluessel-spitze': [datei('s', { status: 'fehler' })] })).toBe(false);
    // Ein zweites, gelungenes Foto im selben Steckplatz genügt.
    expect(schluesselfotosVollstaendig({ ...alle, 'schluessel-spitze': [datei('s', { status: 'fehler' }), datei('s2', { status: 'fertig' })] })).toBe(true);
  });

  it('prüft den Fahrzeugschein nach der Regel und nennt den gescheiterten Upload am gesperrten Schritt', () => {
    const quelle = lies('src/app/(site)/autoschluessel/gehaeuse/anfrage/anfrage-formular.tsx');
    expect(quelle).toContain('const unterlagenFehlen = !hatNutzbareDatei(fotoSchein) || !schluesselfotosVollstaendig(fotos);');
    expect(quelle).toContain('const uploadFehlgeschlagen = uploadGescheitert(fotoSchein, ...Object.values(fotos));');
    expect(quelle).toMatch(/unterlagen: mitUploadHinweis\(\s*'Bitte fügen Sie Vorderseite[^']*',\s*uploadFehlgeschlagen,\s*\)/);
    expect(quelle).toContain("${uploadFehlgeschlagen ? HINWEIS_UPLOAD_GESCHEITERT : 'Das passiert, wenn die Seite neu geladen wurde.'}");
    expect(quelle).not.toMatch(/fotoSchein\.length === 0/);
  });
});

describe('Pflichtprüfungen der übrigen Formulare', () => {
  it('Autoschlüssel-Assistent: Hinweis der Unterlagen-Schritte nennt den gescheiterten Upload', () => {
    const quelle = lies('src/app/(site)/autoschluessel/anfrage/assistent.tsx');
    expect(quelle.match(/unterlagenUploadGescheitert\(stepId, data, dateien\)/g)).toHaveLength(2);
  });

  it('Gemeinsame Fahrzeugschlüssel-Anfrage: Hinweis im Unterlagenschritt und beim Absenden', () => {
    const quelle = lies('src/components/fahrzeug-anfrage/formular.tsx');
    expect(quelle).toContain('unterlagen: mitUploadHinweis(fehltSatz(fehlt), uploadGescheitert),');
    expect(quelle).toContain("offen === 'unterlagen' && uploadGescheitert ? HINWEIS_UPLOAD_GESCHEITERT");
    expect(lies('src/components/fahrzeug-anfrage/zustand.ts')).toContain('const uploadGescheitert = uploadGescheitertBei(fehlt, dateien);');
  });

  it('Einsendung: Karte und Fahrzeugschein zählen nur mit nutzbarer Datei', () => {
    const quelle = lies('src/app/(site)/schluessel-einschicken/anmelden/einsende-formular.tsx');
    expect(quelle).toContain("const karteFehlt = !fahrzeug && data.sicherungskarte === 'ja' && !hatNutzbareDatei(fotoKarte);");
    expect(quelle).toContain('const scheinFehlt = fahrzeug && !hatNutzbareDatei(fotoSchein);');
    expect(quelle).toContain("mitUploadHinweis('Bitte fügen Sie ein Foto Ihres Fahrzeugscheins hinzu.', uploadFehlgeschlagen)");
    expect(quelle).toContain("mitUploadHinweis('Bitte fügen Sie ein Foto Ihrer Sicherungskarte hinzu.', uploadFehlgeschlagen)");
    expect(quelle).not.toMatch(/foto(?:Karte|Schein)\.length === 0/);
  });

  it('Schlüssel nach Vorlage: Fotoschritte, Karte und Absenden zählen nur nutzbare Dateien', () => {
    const quelle = lies('src/app/(site)/schluessel-nach-vorlage/anfrage/anfrage-formular.tsx');
    expect(quelle).toContain('const dreiFotos = hatNutzbareDatei(fotoVorderseite) && hatNutzbareDatei(fotoRueckseite) && hatNutzbareDatei(fotoSpitze);');
    expect(quelle).toContain("const karteFehlt = data.sicherungskarte === 'ja' && !hatNutzbareDatei(fotoKarte);");
    expect(quelle).toContain('(fotosDesSchritts ? hatNutzbareDatei(fotosDesSchritts) : true)');
    expect(quelle).toContain('{!dreiFotos && (');
    expect(quelle.match(/mitUploadHinweis\(/g)).toHaveLength(4);
    expect(quelle).not.toMatch(/foto(?:Vorderseite|Rueckseite|Spitze|Karte)\.length === 0/);
    expect(quelle).not.toMatch(/\?\.length \?\? 1/);
  });

  it('Schlüssel nach Code: Beide Seiten der Karte zählen nur als nutzbare Datei', () => {
    const quelle = lies('src/app/(site)/schluessel-nach-code/[slug]/bestell-formular.tsx');
    expect(quelle).toContain('const karteFehlt = karteNoetig ? fehlendeKartenseiten(karte) : undefined;');
    expect(quelle).toContain("mitUploadHinweis(karteFehlt ?? '', uploadGescheitert(karte.vorderseite, karte.rueckseite))");
    const seiten = lies('src/components/forms/karten-nachweis.tsx');
    expect(seiten).toContain('const vorn = hatNutzbareDatei(fotos.vorderseite);');
    expect(seiten).toContain('const hinten = hatNutzbareDatei(fotos.rueckseite);');
    expect(quelle + seiten).not.toMatch(/\.length === 0/);
  });
});

/**
 * Nach `await uploadsAbwarten()` zählt der aktuelle Stand (`aktuellerStand`/`aktuelleFelder`): Scheiterte ein
 * Pflicht-Upload während des Wartens, geht nichts zum Server bzw. in den Warenkorb, und das Formular zeigt
 * den Hinweis am gesperrten Schritt.
 */
describe('Absenden nach dem Warten auf die Uploads (FA-QA-01-UPLOAD)', () => {
  const FAELLE = [
    {
      name: 'Schlüssel nach Code (Warenkorb)',
      datei: 'src/app/(site)/schluessel-nach-code/[slug]/bestell-formular.tsx',
      pruefung: 'if (karteNoetig && fehlendeKartenseiten(karteJetzt)) return;',
      stand: 'const karteJetzt = aktuelleFelder(karte, uploadErgebnisVon);',
      ziel: 'addCodeKey({',
    },
    {
      name: 'Code-Anfrage',
      datei: 'src/app/(site)/service-und-termin/anfrage/anfrage-formular.tsx',
      pruefung: 'if (mitKarte && fehlendeKartenseiten(aktuelleFelder(karte, uploadErgebnisVon))) {',
      stand: 'aktuelleFelder(karte, uploadErgebnisVon)',
      ziel: 'await submitRecord(',
    },
    {
      name: 'Gehäuse-Anfrage',
      datei: 'src/app/(site)/autoschluessel/gehaeuse/anfrage/anfrage-formular.tsx',
      pruefung: 'if (!hatNutzbareDatei(aktuellerStand(fotoSchein, uploadErgebnisVon)) || !schluesselfotosVollstaendig(aktuelleFelder(fotos, uploadErgebnisVon))) {',
      stand: 'aktuellerStand(fotoSchein, uploadErgebnisVon)',
      ziel: 'await submitRecord(',
    },
    {
      name: 'Einsendung',
      datei: 'src/app/(site)/schluessel-einschicken/anmelden/einsende-formular.tsx',
      pruefung: 'if (nachweisJetzt && !hatNutzbareDatei(nachweisJetzt)) {',
      stand: 'aktuellerStand(fotoSchein, uploadErgebnisVon)',
      ziel: 'await submitRecord(',
    },
    {
      name: 'Schlüssel nach Vorlage',
      datei: 'src/app/(site)/schluessel-nach-vorlage/anfrage/anfrage-formular.tsx',
      pruefung: 'if (pflichtJetzt.some((liste) => !hatNutzbareDatei(aktuellerStand(liste, uploadErgebnisVon)))) {',
      stand: "const pflichtJetzt = [fotoVorderseite, fotoRueckseite, fotoSpitze, ...(data.sicherungskarte === 'ja' ? [fotoKarte] : [])];",
      ziel: 'await submitRecord(',
    },
    {
      name: 'Gemeinsame Fahrzeugschlüssel-Anfrage',
      datei: 'src/components/fahrzeug-anfrage/formular.tsx',
      pruefung: 'if (fehltImUnterlagenschritt(klasse, pflicht, data, dateienJetzt).length > 0) {',
      stand: 'fotos: aktuelleFelder(dateien.fotos, uploadErgebnisVon),',
      ziel: 'await submitRecord(',
    },
    {
      name: 'Autoschlüssel-Assistent',
      datei: 'src/app/(site)/autoschluessel/anfrage/assistent.tsx',
      pruefung: 'const incomplete = firstIncompleteStep(dateienJetzt);',
      stand: 'const dateienJetzt = aktuelleFelder(files, uploadErgebnisVon);',
      ziel: 'await submitRecord(',
    },
  ];

  it.each(FAELLE)('$name: prüft den Stand nach dem Warten, bevor etwas weitergeht', ({ datei, pruefung, stand, ziel }) => {
    const quelle = lies(datei);
    const warten = quelle.indexOf('await uploadsAbwarten();');
    expect(warten).toBeGreaterThan(-1);
    expect(quelle.indexOf(stand)).toBeGreaterThan(warten);
    expect(quelle.indexOf(pruefung)).toBeGreaterThan(warten);
    expect(quelle.indexOf(pruefung)).toBeLessThan(quelle.indexOf(ziel, warten));
  });

  it('Assistent: Die Meldung nach dem Warten nennt den gescheiterten Upload aus demselben Stand', () => {
    const quelle = lies('src/app/(site)/autoschluessel/anfrage/assistent.tsx');
    expect(quelle).toContain('${blockedHint(incomplete.id, dateienJetzt)}');
    expect(quelle).toContain('return unterlagenSchrittErfuellt(stepId, current, dateien);');
  });
});

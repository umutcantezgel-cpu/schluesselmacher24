import { describe, expect, it } from 'vitest';

import type { DateiStand } from '@/components/forms/upload-stand';

import { schluesselfotosFreiwillig, unterlagenSchrittErfuellt, unterlagenUploadGescheitert, type DateienJeFeld } from './unterlagen-pruefung';

/** Datei ohne Upload-Stand, wie bisher gezählt. */
const DATEI: DateiStand & { name: string } = { name: 'foto.jpg' };
const GESCHEITERT: DateiStand & { name: string } = { name: 'foto.jpg', status: 'fehler' };
const LAEDT: DateiStand & { name: string } = { name: 'foto.jpg', status: 'laedt' };

function dateien(belegt: Partial<Record<keyof DateienJeFeld, number>> = {}): DateienJeFeld {
  const feld = (anzahl = 0) => Array.from({ length: anzahl }, () => DATEI);
  return {
    vorderseite: feld(belegt.vorderseite),
    rueckseite: feld(belegt.rueckseite),
    bart: feld(belegt.bart),
    detail: feld(belegt.detail),
    fahrzeugschein: feld(belegt.fahrzeugschein),
  };
}

const ALLE_FOTOS = { vorderseite: 1, rueckseite: 1, bart: 1 };

describe('Unterlagen im Autoschlüssel-Assistenten', () => {
  // Regel des Inhabers (FA-KERN-02, A-048): Ausnahme nur bei ausdrücklich bestätigtem Totalverlust.
  it('macht Schlüsselfotos nur bei bestätigtem Totalverlust freiwillig', () => {
    expect(schluesselfotosFreiwillig(0, true)).toBe(true);
    // 0 funktionierende Schlüssel, aber ein defekter ist noch da: Fotos bleiben Pflicht.
    expect(schluesselfotosFreiwillig(0, false)).toBe(false);
    expect(schluesselfotosFreiwillig(1, true)).toBe(false);
    expect(schluesselfotosFreiwillig(2, false)).toBe(false);
    expect(schluesselfotosFreiwillig(null, true)).toBe(false);
  });

  it('lässt den Fotoschritt nur bei bestätigtem Totalverlust ohne Fotos zu', () => {
    expect(unterlagenSchrittErfuellt('schluesselfotos', { workingKeys: 0, keinSchluesselMehr: true, entitlementConfirmed: false }, dateien())).toBe(true);
    expect(unterlagenSchrittErfuellt('schluesselfotos', { workingKeys: 0, keinSchluesselMehr: false, entitlementConfirmed: false }, dateien())).toBe(false);
  });

  it('verlangt Vorderseite, Rückseite und Spitze, solange ein Schlüssel da ist', () => {
    const angaben = { workingKeys: 1, keinSchluesselMehr: false, entitlementConfirmed: true };
    expect(unterlagenSchrittErfuellt('schluesselfotos', angaben, dateien())).toBe(false);
    expect(unterlagenSchrittErfuellt('schluesselfotos', angaben, dateien({ vorderseite: 1, rueckseite: 1 }))).toBe(false);
    expect(unterlagenSchrittErfuellt('schluesselfotos', angaben, dateien(ALLE_FOTOS))).toBe(true);
    // Die Nahaufnahme bleibt freiwillig.
    expect(unterlagenSchrittErfuellt('schluesselfotos', angaben, dateien({ detail: 2 }))).toBe(false);
  });

  it('verlangt den Fahrzeugschein auch bei Totalverlust', () => {
    const angaben = { workingKeys: 0, keinSchluesselMehr: true, entitlementConfirmed: true };
    expect(unterlagenSchrittErfuellt('fahrzeugschein', angaben, dateien())).toBe(false);
    expect(unterlagenSchrittErfuellt('fahrzeugschein', angaben, dateien({ fahrzeugschein: 1 }))).toBe(true);
  });

  it('verlangt die Bestätigung der Berechtigung zum Fahrzeugschein', () => {
    const angaben = { workingKeys: 0, keinSchluesselMehr: true, entitlementConfirmed: false };
    expect(unterlagenSchrittErfuellt('fahrzeugschein', angaben, dateien({ fahrzeugschein: 1 }))).toBe(false);
  });

  // FA-QA-01-UPLOAD: Ein gescheiterter Upload zählt nicht als Datei; ein laufender zählt wie bisher.
  it('zählt einen gescheiterten Fahrzeugschein nicht und nennt den Grund', () => {
    const angaben = { workingKeys: 1, keinSchluesselMehr: false, entitlementConfirmed: true };
    const mitFehler = { ...dateien(), fahrzeugschein: [GESCHEITERT] };
    expect(unterlagenSchrittErfuellt('fahrzeugschein', angaben, mitFehler)).toBe(false);
    expect(unterlagenUploadGescheitert('fahrzeugschein', angaben, mitFehler)).toBe(true);
    // Ein zweiter, gelungener Upload genügt; der Grund entfällt.
    const ersetzt = { ...dateien(), fahrzeugschein: [GESCHEITERT, { name: 'schein.pdf', status: 'fertig' as const }] };
    expect(unterlagenSchrittErfuellt('fahrzeugschein', angaben, ersetzt)).toBe(true);
    expect(unterlagenUploadGescheitert('fahrzeugschein', angaben, ersetzt)).toBe(false);
    // Läuft der Upload noch, zählt die Datei wie bisher.
    expect(unterlagenSchrittErfuellt('fahrzeugschein', angaben, { ...dateien(), fahrzeugschein: [LAEDT] })).toBe(true);
  });

  it('zählt ein gescheitertes Schlüsselfoto nicht, außer bei bestätigtem Totalverlust', () => {
    const angaben = { workingKeys: 1, keinSchluesselMehr: false, entitlementConfirmed: true };
    const mitFehler = { ...dateien(ALLE_FOTOS), rueckseite: [GESCHEITERT] };
    expect(unterlagenSchrittErfuellt('schluesselfotos', angaben, mitFehler)).toBe(false);
    expect(unterlagenUploadGescheitert('schluesselfotos', angaben, mitFehler)).toBe(true);
    // Leeres Feld ohne gescheiterten Upload: gesperrt, aber ohne den Satz zum Upload.
    expect(unterlagenUploadGescheitert('schluesselfotos', angaben, dateien({ vorderseite: 1 }))).toBe(false);
    // Gescheiterte freiwillige Nahaufnahme sperrt nichts.
    expect(unterlagenSchrittErfuellt('schluesselfotos', angaben, { ...dateien(ALLE_FOTOS), detail: [GESCHEITERT] })).toBe(true);
    const totalverlust = { workingKeys: 0, keinSchluesselMehr: true, entitlementConfirmed: true };
    expect(unterlagenSchrittErfuellt('schluesselfotos', totalverlust, mitFehler)).toBe(true);
    expect(unterlagenUploadGescheitert('schluesselfotos', totalverlust, mitFehler)).toBe(false);
  });
});

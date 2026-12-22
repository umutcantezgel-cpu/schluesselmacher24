/* ==========================================================================
   Woher kommt die Anfrage? (REQ-55)
   Der Bereich im Kopf jeder Mail: der Leistungsbereich des Vorgangs, genauer
   das Formular, wo der Vorgang es schon trägt. Nur Namen aus dieser Liste,
   nie ein Wert aus dem Browser; gespeichert wird dafür nichts.
   Reine Funktionen, relative Importe.
   ========================================================================== */

import type { AreaKey, BusinessRecord } from '../../types';
import type { Mailkopf } from '../html';
import { ART_LABEL, BEREICH_LABEL } from './gemeinsam';

type Namen = Readonly<Record<string, string>>;

/** Formulare eines Bereichs nach der Quelle des Vorgangs (`payload.quelle`). */
export const FORMULAR_NAMEN: Partial<Record<AreaKey, Namen>> = {
  autoschluessel: { motorrad: 'Motorradschlüssel', gehaeuse: 'Autoschlüsselgehäuse' },
  'schluessel-nach-vorlage': { einsenden: 'Schlüssel einschicken' },
  'service-und-termin': { 'vor-ort': 'Einsatz vor Ort', kontakt: 'Kontaktformular', beratung: 'Beratung mit Rückruf' },
};

/** Gemeinsame Fahrzeug-Anfrage nach Klasse; Auto und „nicht gefunden“ bleiben „Autoschlüssel“. */
export const KLASSEN_NAMEN: Namen = {
  motorrad: 'Motorradschlüssel',
  roller: 'Rollerschlüssel',
  'e-scooter': 'E-Scooter-Schlüssel',
  seniorenmobil: 'Seniorenmobil-Schlüssel',
  fahrrad: 'Fahrradschlüssel',
};

/** Konfiguratoren der Zylindersysteme nach der Kennung des Systems. */
export const SYSTEM_NAMEN: Namen = { 'bks-pz88': 'Zylinder BKS PZ 88', 'abus-magtec': 'Zylinder ABUS Magtec' };

function name(namen: Namen | undefined, kennung: unknown): string | undefined {
  return namen && typeof kennung === 'string' && Object.hasOwn(namen, kennung) ? namen[kennung] : undefined;
}

/** System einer Zylinderbestellung, wenn alle Zylinder aus demselben Konfigurator kommen. */
function bestelltesSystem(vorgang: BusinessRecord): string | undefined {
  const zylinder = (vorgang.lines ?? []).filter((line) => line.kind === 'zylinder-schliessung');
  return Object.keys(SYSTEM_NAMEN).find((id) => zylinder.length > 0 && zylinder.every((line) => line.productId.startsWith(`${id}-`)));
}

export function herkunft(vorgang: BusinessRecord): string {
  const daten = vorgang.payload ?? {};
  if (vorgang.kind === 'partner') return 'Partner werden';
  const formular =
    vorgang.area === 'gleichschliessende-zylinder'
      ? name(SYSTEM_NAMEN, bestelltesSystem(vorgang) ?? daten.system)
      : daten.quelle === 'fahrzeug-anfrage'
        ? name(KLASSEN_NAMEN, daten.klasse)
        : name(FORMULAR_NAMEN[vorgang.area], daten.quelle);
  if (formular) return formular;
  // Der Sicherheitscheck trägt keine Quelle, aber den Vermerk zum Rechtshinweis.
  if (vorgang.area === 'sicherheitstechnik' && 'legalNoticeShown' in daten) return 'Sicherheitscheck';
  // Allgemeine Anfrage zu einem anderen Thema, abgelegt unter „Service und Termin“ (FA-KERN-02).
  const thema = vorgang.area === 'service-und-termin' ? name(BEREICH_LABEL, daten.thema) : undefined;
  return thema ?? BEREICH_LABEL[vorgang.area] ?? vorgang.area;
}

/** Kopf einer Mail zu einem Vorgang: Bereich, Art und Vorgangsnummer. */
export function vorgangskopf(vorgang: BusinessRecord): Mailkopf {
  // Unter „Partner werden“ genügt „Bewerbung“.
  const art = vorgang.kind === 'partner' ? 'Bewerbung' : ART_LABEL[vorgang.kind];
  return { bereich: herkunft(vorgang), art, nummer: vorgang.reference };
}

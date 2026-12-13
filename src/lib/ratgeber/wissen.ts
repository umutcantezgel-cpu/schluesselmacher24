import { wissenAus, type WissenZuordnung } from '@/lib/leistungen/wissen';

/*
 * Normen und Fachbegriffe je Ratgeber aus dem Repo (M6-T09). Zugeordnet ist nur, was der Text des Beitrags selbst
 * nennt, ohne den Begriff, den der Beitrag zum Thema hat und ohnehin erklärt (etwa „Mehrfachverriegelung“ in
 * „Mehrfachverriegelung erklärt“). Der Test prüft, dass jeder Begriff und jede Norm im Text steht (R3, R4).
 */
export const RATGEBER_WISSEN: Readonly<Record<string, WissenZuordnung>> = {
  // Schließanlagen und Zylinder
  'schliessanlage-planen': { normen: [], begriffe: ['gleichschliessend', 'sicherungskarte', 'nachbestellung', 'berechtigungsgruppe'] },
  'schliessanlage-mehrfamilienhaus': { normen: [], begriffe: ['zentralschloss', 'sicherungskarte', 'feststellanlage', 'rettungsweg'] },
  'schluessel-einer-schliessanlage-nachbestellen': {
    normen: [],
    begriffe: ['schliessplan', 'geschuetztes-profil', 'mass-a-und-b', 'einzelschluessel'],
  },
  'schliessanlagenschluessel-verloren': { normen: [], begriffe: ['hauptschluessel', 'sicherungskarte', 'schliessplan', 'zentralschloss'] },
  'zylinder-sicherheitsmerkmale': {
    normen: ['din-en-1303'],
    begriffe: ['not-und-gefahrenfunktion', 'freilauf', 'zylinderabdeckung', 'sicherungskarte'],
  },
  'gleichschliessend-haus-und-garage': { normen: [], begriffe: ['halbzylinder', 'stulpschraube', 'sicherungskarte', 'schliessanlage'] },
  'knaufzylinder-oder-doppelzylinder': { normen: [], begriffe: ['not-und-gefahrenfunktion', 'freilauf', 'mass-a-und-b', 'panikschloss'] },
  'profilzylinder-wechseln': { normen: [], begriffe: ['mass-a-und-b', 'schliessbart', 'halbzylinder', 'geschuetztes-profil'] },
  // Türen, Schlösser und Beschläge
  'fluchttuer-richtig-ausstatten': {
    normen: ['din-en-179', 'din-en-1125', 'asr-a2-3'],
    begriffe: ['notausgangsverschluss', 'paniktuerverschluss', 'feststellanlage'],
  },
  'panikfunktionen-erklaert': {
    normen: ['din-en-179', 'din-en-1125'],
    begriffe: ['freilauf', 'dornmass', 'notausgangsverschluss', 'paniktuerverschluss'],
  },
  'brandschutztuer-offen-halten': {
    normen: ['din-en-1155'],
    begriffe: ['rauchschutztuer', 'rauchabschnitt', 'selbstschliessend', 'tuerschliesser'],
  },
  'tuerschliesser-auswaehlen': {
    normen: ['din-en-1154', 'din-en-1155'],
    begriffe: ['feststellanlage', 'rauchschutztuer', 'fluchttuer'],
  },
  'wohnungstuer-nachruesten': {
    normen: ['din-en-1627', 'din-en-1303'],
    begriffe: ['querriegelschloss', 'bandseitensicherung', 'schliessblech', 'bohrschutz'],
  },
  'schutzbeschlag-auswaehlen': {
    normen: ['din-18257', 'din-en-1906'],
    begriffe: ['zylinderabdeckung', 'zylinderueberstand', 'dornmass', 'wechselgarnitur'],
  },
  'einsteckschloss-tauschen': {
    normen: ['din-18251', 'din-en-12209'],
    begriffe: ['schliessblech', 'falle-und-riegel', 'buntbartschloss', 'wechselgarnitur'],
  },
  'mehrfachverriegelung-erklaert': { normen: [], begriffe: ['einsteckschloss', 'schliessblech', 'fluchttuer', 'rauchschutztuer'] },
  // Elektronischer Zutritt
  'elektronischen-zylinder-nachruesten': {
    normen: [],
    begriffe: ['online-offline-system', 'programmiergeraet', 'stulpschraube', 'transponder'],
  },
  'transponder-verloren': { normen: [], begriffe: ['medium-sperren', 'online-offline-system', 'programmiergeraet', 'ereignisprotokoll'] },
  'zeitprofile-und-berechtigungsgruppen': {
    normen: [],
    begriffe: ['online-offline-system', 'programmiergeraet', 'ereignisprotokoll', 'tuerliste'],
  },
  'tuer-elektrisch-oeffnen': {
    normen: ['asr-a2-3'],
    begriffe: ['motorschloss', 'notoeffnungstaster', 'online-offline-system', 'codetastatur'],
  },
  // Schlüssel nach Code und Vorlage
  'briefkastenschluessel-nachbestellen': {
    normen: [],
    begriffe: ['sicherungskarte', 'codekarte', 'schluessel-nach-vorlage', 'schliessanlage'],
  },
  'moebelschluessel-und-spindschluessel': {
    normen: [],
    begriffe: ['schluesselcode', 'codekarte', 'schluesselrohling', 'schluessel-nach-vorlage'],
  },
  'schluessel-nachmachen-lassen': {
    normen: [],
    begriffe: ['wendeschluessel', 'geschuetztes-profil', 'sicherungskarte', 'berechtigungsnachweis'],
  },
  'schluessel-einschicken-ablauf': { normen: [], begriffe: ['vorgangsnummer', 'sicherungskarte', 'stand-des-auftrags'] },
  // Fahrzeuge
  'zweitschluessel-auto': { normen: [], begriffe: ['anlernen', 'fahrzeugschein', 'vollmacht', 'steuergeraet'] },
  'funkschluessel-reagiert-nicht': { normen: [], begriffe: ['knopfzelle', 'wegfahrsperre', 'notschluessel', 'anlernen'] },
  'autoschluessel-gehaeuse-kaputt': { normen: [], begriffe: ['transponder', 'wegfahrsperre', 'klappschluessel', 'knopfzelle'] },
  'keyless-smart-key-ersetzen': { normen: [], begriffe: ['notschluessel', 'anlernen', 'diagnoseschnittstelle', 'vollmacht'] },
  'motorradschluessel-verloren': { normen: [], begriffe: ['wegfahrsperre', 'fahrzeugschein', 'vollmacht', 'anlernen'] },
  'fahrradschluessel-nachmachen': { normen: [], begriffe: ['codekarte', 'schluesselcode', 'schluesselrohling', 'berechtigungsnachweis'] },
  'e-scooter-und-seniorenmobil-schluessel': {
    normen: [],
    begriffe: ['fahrzeugidentifizierungsnummer', 'fahrzeugschein', 'wegfahrsperre', 'berechtigungsnachweis'],
  },
  'auto-zugefallen-schluessel-drin': { normen: [], begriffe: ['fahrzeugoeffnung', 'notschluessel', 'fahrzeugschein', 'vollmacht'] },
};

/** Begriffe und Normen eines Ratgebers; ohne Eintrag `null`. */
export function ratgeberWissen(slug: string) {
  return wissenAus(RATGEBER_WISSEN[slug]);
}

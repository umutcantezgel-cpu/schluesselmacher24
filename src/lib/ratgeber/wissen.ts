import { wissenAus, type WissenZuordnung } from '@/lib/leistungen/wissen';

/*
 * Normen und Fachbegriffe je Ratgeber aus dem Repo (M6-T09). Zugeordnet ist nur, was der Text des Beitrags nennt,
 * aber nicht selbst erklärt: Ein Haiku-Prüfer und ein Gegenprüfer haben jeden Eintrag gegen den Text geprüft, der Test
 * verlangt, dass Begriff oder Norm im Text stehen und die Erklärung keinen Satz des Beitrags wiederholt (R3, R4).
 * Ratgeber ohne solchen Begriff bleiben ohne Abschnitt.
 */
export const RATGEBER_WISSEN: Readonly<Record<string, WissenZuordnung>> = {
  // Schließanlagen und Zylinder
  'schliessanlage-planen': { normen: [], begriffe: ['gleichschliessend', 'nachbestellung'] },
  'schliessanlage-mehrfamilienhaus': { normen: [], begriffe: ['schliessplan', 'transponder'] },
  'schluessel-einer-schliessanlage-nachbestellen': {
    normen: [],
    begriffe: ['mass-a-und-b', 'stulpschraube', 'schluesselkanal'],
  },
  'zylinder-sicherheitsmerkmale': { normen: [], begriffe: ['freilauf', 'schliesszylinder', 'mass-a-und-b'] },
  'gleichschliessend-haus-und-garage': { normen: [], begriffe: ['sicherungskarte'] },
  'knaufzylinder-oder-doppelzylinder': { normen: [], begriffe: ['profilzylinder'] },
  'profilzylinder-wechseln': { normen: [], begriffe: ['panikschloss', 'schliessanlage', 'sicherungskarte'] },
  // Türen, Schlösser und Beschläge
  'fluchttuer-richtig-ausstatten': { normen: [], begriffe: ['feststellanlage', 'mehrfachverriegelung'] },
  'panikfunktionen-erklaert': {
    normen: ['din-en-179', 'din-en-1125'],
    begriffe: ['dornmass', 'schliessanlage', 'sicherungskarte'],
  },
  'brandschutztuer-offen-halten': { normen: [], begriffe: ['tuerschliesser'] },
  'tuerschliesser-auswaehlen': { normen: ['din-en-1155'], begriffe: ['feststellanlage', 'selbstschliessend'] },
  'schutzbeschlag-auswaehlen': { normen: [], begriffe: ['dornmass', 'entfernung', 'zylinderkern'] },
  'einsteckschloss-tauschen': { normen: [], begriffe: ['sicherungskarte'] },
  // Elektronischer Zutritt
  'elektronischen-zylinder-nachruesten': { normen: [], begriffe: ['stulpschraube', 'programmiergeraet'] },
  'transponder-verloren': { normen: [], begriffe: ['online-offline-system', 'programmiergeraet'] },
  'zeitprofile-und-berechtigungsgruppen': {
    normen: [],
    begriffe: ['programmiergeraet', 'schliessanlage', 'transponder', 'wandleser'],
  },
  'tuer-elektrisch-oeffnen': {
    normen: ['asr-a2-3'],
    begriffe: ['notoeffnungstaster', 'online-offline-system', 'einsteckschloss', 'not-und-gefahrenfunktion'],
  },
  // Schlüssel nach Code und Vorlage
  'briefkastenschluessel-nachbestellen': { normen: [], begriffe: ['schliessanlage', 'codekarte'] },
  'moebelschluessel-und-spindschluessel': {
    normen: [],
    begriffe: ['codekarte', 'schluessel-nach-vorlage', 'schliessanlage', 'sicherungskarte'],
  },
  'schluessel-nachmachen-lassen': {
    normen: [],
    begriffe: ['sicherungskarte', 'schluesselrohling', 'schluesselkanal', 'begleitschein'],
  },
  'schluessel-einschicken-ablauf': { normen: [], begriffe: ['sicherungskarte', 'fahrzeugschein'] },
  // Fahrzeuge
  'zweitschluessel-auto': { normen: [], begriffe: ['anlernen', 'fahrzeugschein', 'steuergeraet', 'transponder'] },
  'funkschluessel-reagiert-nicht': { normen: [], begriffe: ['anlernen', 'wegfahrsperre', 'steuergeraet', 'vollmacht'] },
  'autoschluessel-gehaeuse-kaputt': {
    normen: [],
    begriffe: ['transponder', 'wegfahrsperre', 'knopfzelle', 'vollmacht'],
  },
  'keyless-smart-key-ersetzen': { normen: [], begriffe: ['diagnoseschnittstelle'] },
  'motorradschluessel-verloren': { normen: [], begriffe: ['wegfahrsperre'] },
  'fahrradschluessel-nachmachen': { normen: [], begriffe: ['codekarte'] },
  'e-scooter-und-seniorenmobil-schluessel': { normen: [], begriffe: ['fahrzeugschein'] },
  'auto-zugefallen-schluessel-drin': { normen: [], begriffe: ['fahrzeugschein'] },
};

/** Begriffe und Normen eines Ratgebers; ohne Eintrag `null`. */
export function ratgeberWissen(slug: string) {
  return wissenAus(RATGEBER_WISSEN[slug]);
}

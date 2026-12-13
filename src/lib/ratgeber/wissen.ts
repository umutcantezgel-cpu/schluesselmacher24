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
  'schluessel-einer-schliessanlage-nachbestellen': { normen: [], begriffe: ['mass-a-und-b'] },
  'zylinder-sicherheitsmerkmale': { normen: [], begriffe: ['freilauf'] },
  'gleichschliessend-haus-und-garage': { normen: [], begriffe: ['sicherungskarte'] },
  // Türen, Schlösser und Beschläge
  'fluchttuer-richtig-ausstatten': { normen: [], begriffe: ['feststellanlage'] },
  'panikfunktionen-erklaert': { normen: ['din-en-1125', 'din-en-179'], begriffe: ['dornmass'] },
  'brandschutztuer-offen-halten': { normen: [], begriffe: ['tuerschliesser'] },
  'tuerschliesser-auswaehlen': { normen: ['din-en-1155'], begriffe: ['feststellanlage'] },
  'schutzbeschlag-auswaehlen': { normen: [], begriffe: ['dornmass'] },
  // Elektronischer Zutritt
  'elektronischen-zylinder-nachruesten': { normen: [], begriffe: ['stulpschraube', 'programmiergeraet'] },
  'transponder-verloren': { normen: [], begriffe: ['online-offline-system', 'programmiergeraet'] },
  'zeitprofile-und-berechtigungsgruppen': { normen: [], begriffe: ['programmiergeraet'] },
  'tuer-elektrisch-oeffnen': { normen: ['asr-a2-3'], begriffe: ['notoeffnungstaster', 'online-offline-system'] },
  // Schlüssel nach Code und Vorlage
  'briefkastenschluessel-nachbestellen': { normen: [], begriffe: ['schliessanlage', 'codekarte'] },
  'moebelschluessel-und-spindschluessel': { normen: [], begriffe: ['codekarte', 'schluessel-nach-vorlage'] },
  'schluessel-nachmachen-lassen': { normen: [], begriffe: ['sicherungskarte'] },
  'schluessel-einschicken-ablauf': { normen: [], begriffe: ['sicherungskarte'] },
  // Fahrzeuge
  'zweitschluessel-auto': { normen: [], begriffe: ['anlernen', 'fahrzeugschein', 'steuergeraet'] },
  'funkschluessel-reagiert-nicht': { normen: [], begriffe: ['anlernen', 'wegfahrsperre'] },
  'autoschluessel-gehaeuse-kaputt': { normen: [], begriffe: ['transponder', 'wegfahrsperre', 'knopfzelle'] },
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

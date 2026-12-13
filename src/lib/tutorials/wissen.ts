import { wissenAus, type WissenZuordnung } from '@/lib/leistungen/wissen';

/*
 * Fachbegriffe und Normen je Anleitung (M2-T04, A-146). Zugeordnet ist nur, was der Text der Anleitung selbst nennt,
 * ohne den Begriff, den die Anleitung ohnehin erklärt (etwa „gleichschließend“ in „Was bedeutet gleichschließend?“).
 * Anleitungen ohne weiteren Begriff bleiben ohne Abschnitt (R3, R4).
 */
export const TUTORIAL_WISSEN: Readonly<Record<string, WissenZuordnung>> = {
  'schluessel-richtig-fotografieren': { normen: [], begriffe: ['schluesselprofil', 'schluesselrohling', 'sicherungskarte'] },
  'autoschluessel-richtig-fotografieren': { normen: [], begriffe: ['klappschluessel', 'fahrzeugschein'] },
  'angaben-im-fahrzeugschein': { normen: [], begriffe: ['fahrzeugidentifizierungsnummer'] },
  'so-funktioniert-schluessel-nach-code': {
    normen: [],
    // „Nachweis, dass Sie Nachschlüssel bestellen dürfen“ und „Schlüssel nach Vorlage“ nennt der Text selbst (A-164).
    begriffe: [
      'schluesselcode',
      'geschuetztes-profil',
      'sicherungskarte',
      'schliessplan',
      'berechtigungsnachweis',
      'schluessel-nach-vorlage',
    ],
  },
  'schluessel-richtig-einschicken': { normen: [], begriffe: ['vorgangsnummer', 'sicherungskarte'] },
  'profilzylinder-messen': { normen: ['din-18252'], begriffe: ['stulpschraube', 'mass-a-und-b', 'halbzylinder'] },
  'was-bedeutet-gleichschliessend': { normen: [], begriffe: ['schliessanlage'] },
  'hs-und-ghs': { normen: [], begriffe: ['zentralschloss'] },
  gehaeuseumbau: { normen: [], begriffe: ['fahrzeugschein'] },
};

/** Begriffe und Normen einer Anleitung; ohne Eintrag `null`. */
export function tutorialWissen(slug: string) {
  return wissenAus(TUTORIAL_WISSEN[slug]);
}

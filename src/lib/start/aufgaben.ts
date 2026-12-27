import type { Bildverhaeltnis } from '@/components/ui/bildrahmen';

/*
 * Daten der sechs Aufgaben am Schlüsselbrett der Startseite (Dokument 08, Abschnitt 5; Dokument 12, Abschnitt 3.1).
 * Titel und Sätze sind Entwürfe, die der Inhaber freigibt (F-12-4). Ziele sind vorhandene Routen unter src/app/(site)/.
 * Die fünfte heißt wie die Themenwelt „Elektronische Zutrittslösungen“ (Anweisung des Nutzers vom 12.12.2026, Mission M1-T01).
 */

export interface Aufgabe {
  id: string;
  titel: string;
  satz: string;
  href: string;
}

export const AUFGABEN: readonly Aufgabe[] = [
  { id: 'autoschluessel', titel: 'Autoschlüssel', satz: 'Nachmachen, anlernen, ersetzen', href: '/autoschluessel' },
  { id: 'schluessel-nach-code', titel: 'Schlüssel nach Code', satz: 'Haustür, Briefkasten, Vorhangschloss, Spind', href: '/schluessel-nach-code' },
  { id: 'zylinder-nach-mass', titel: 'Zylinder nach Maß', satz: 'Ein Schlüssel für alle Türen', href: '/gleichschliessende-zylinder' },
  { id: 'schliessanlage', titel: 'Schließanlage', satz: 'Planen und anfragen', href: '/schliessanlagen' },
  { id: 'elektronische-zutrittsloesungen', titel: 'Elektronische Zutrittslösungen', satz: 'Digitale Zylinder und Leser', href: '/elektronische-zutrittsloesungen' },
  { id: 'schluessel-einschicken', titel: 'Schlüssel einschicken', satz: 'Original senden, Kopie erhalten', href: '/schluessel-einschicken' },
];

/** Seitenverhältnis der Kategorie- und Fahrzeugkacheln (Dokument 07, Abschnitt 8). */
export type KachelFormat = Extract<Bildverhaeltnis, '1/1' | '4/3'>;

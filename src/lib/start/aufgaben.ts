import type { Bildverhaeltnis } from '@/components/ui/bildrahmen';

/*
 * Daten der sechs Aufgaben der Startseite: Kacheln unter dem Hero und Dinge am Schlüsselbrett (Dokument 08, Abschnitt 5; Dokument 12, Abschnitt 3.1).
 * Titel und Sätze sind Entwürfe, die der Inhaber freigibt (F-12-4). Ziele sind vorhandene Routen unter src/app/(site)/.
 * Die fünfte Kachel heißt wie die Themenwelt „Elektronische Zutrittslösungen“ (Anweisung des Nutzers vom 12.12.2026, Mission M1-T01).
 */

export interface Aufgabe {
  id: string;
  titel: string;
  satz: string;
  href: string;
  /** Bild-ID im Bildregister (A01 bis A06). */
  bildId: string;
}

export const AUFGABEN: readonly Aufgabe[] = [
  { id: 'autoschluessel', titel: 'Autoschlüssel', satz: 'Nachmachen, anlernen, ersetzen', href: '/autoschluessel', bildId: 'A01' },
  { id: 'schluessel-nach-code', titel: 'Schlüssel nach Code', satz: 'Haustür, Briefkasten, Vorhangschloss, Spind', href: '/schluessel-nach-code', bildId: 'A02' },
  { id: 'zylinder-nach-mass', titel: 'Zylinder nach Maß', satz: 'Ein Schlüssel für alle Türen', href: '/gleichschliessende-zylinder', bildId: 'A03' },
  { id: 'schliessanlage', titel: 'Schließanlage', satz: 'Planen und anfragen', href: '/schliessanlagen', bildId: 'A04' },
  { id: 'elektronische-zutrittsloesungen', titel: 'Elektronische Zutrittslösungen', satz: 'Digitale Zylinder und Leser', href: '/elektronische-zutrittsloesungen', bildId: 'A05' },
  { id: 'schluessel-einschicken', titel: 'Schlüssel einschicken', satz: 'Original senden, Kopie erhalten', href: '/schluessel-einschicken', bildId: 'A06' },
];

/** Seitenverhältnis der Kategorie- und Fahrzeugkacheln (Dokument 07, Abschnitt 8). */
export type KachelFormat = Extract<Bildverhaeltnis, '1/1' | '4/3'>;

import { branchePfad, branchen, prueflistePfad } from '@/lib/branchen';
import { anleitungPdfPfad } from '@/lib/pdf/anleitung';
import { ersterSatz, tutorialPfad } from '@/lib/tutorials/tutorials';
import type { Tutorial } from '@/lib/types';

/*
 * Dokumente zum Ausdrucken (M6, Z-10): jede veröffentlichte Anleitung und jede Prüfliste der Branchen als PDF,
 * je mit ihrer Seite. Die Liste entsteht aus den Daten; es gibt keine Datei ohne Seite und keine Seite ohne Datei.
 */

export interface DruckDokument {
  id: string;
  titel: string;
  /** Ein Satz zum Inhalt, aus der Seite übernommen. */
  satz: string;
  pdf: string;
  seite: string;
}

export interface DokumentGruppe {
  id: 'anleitungen' | 'prueflisten';
  titel: string;
  lead: string;
  dokumente: DruckDokument[];
}

export function druckDokumente(tutorials: readonly Tutorial[]): DokumentGruppe[] {
  return [
    {
      id: 'anleitungen',
      titel: 'Anleitungen',
      lead: 'Jede Anleitung mit Kurzantwort und allen Schritten, dazu eine Spalte zum Abhaken.',
      dokumente: tutorials.map((tutorial) => ({
        id: `anleitung-${tutorial.slug}`,
        titel: tutorial.title,
        satz: ersterSatz(tutorial.answer),
        pdf: anleitungPdfPfad(tutorial.slug),
        seite: tutorialPfad(tutorial),
      })),
    },
    {
      id: 'prueflisten',
      titel: 'Prüflisten für Einrichtungen und Betriebe',
      lead: 'Je Branche die Punkte zum Abhaken, die Vorschriften mit Fundstelle und die Unterlagen für die Anfrage.',
      dokumente: branchen().map((branche) => ({
        id: `pruefliste-${branche.slug}`,
        titel: `Prüfliste ${branche.name}`,
        satz: ersterSatz(branche.lead),
        pdf: prueflistePfad(branche.slug),
        seite: branchePfad(branche.slug),
      })),
    },
  ];
}

/** Zahl aller Dokumente. */
export function dokumentZahl(gruppen: readonly DokumentGruppe[]): number {
  return gruppen.reduce((summe, gruppe) => summe + gruppe.dokumente.length, 0);
}

import { SystemWege, type SystemWeg } from '@/components/zylindersystem/wege';
import { MAGTEC_POSITION } from '@/lib/abus-magtec/kern';

/*
 * Die zwei Bestellwege für ABUS Magtec.1500 (Paket B28-MAGTEC-01): Einzelschließung oder Sperrschließung mit
 * Sicherungskarte (REQ-22), mit den Beispielen des Briefings. Die Übersicht `/abus-magtec` baut ihre Karten aus
 * derselben Liste, die Seite der gleichschließenden Zylinder zeigt sie als große Schaltflächen. Ohne Preise und Daten.
 */

export const MAGTEC_WEGE: readonly SystemWeg[] = [
  {
    art: 'einzel',
    nummer: 'Weg 1',
    titel: 'Einzelschließung',
    satz: 'Jeder Zylinder hat seine eigene Schließung. Die Schlüssel gehören zum jeweiligen Zylinder.',
    beispiel: 'Beispiel: Die Bürotür öffnet nicht mit dem Kellerschlüssel.',
    knopf: 'Einzelschließung zusammenstellen',
    href: MAGTEC_POSITION.einzel.konfigurator,
  },
  {
    art: 'sperr',
    nummer: 'Weg 2',
    titel: 'Sperrschließung',
    satz: 'Mehrere Zylinder schließen mit demselben Schlüssel. Dazu gehört eine Sicherungskarte.',
    beispiel: 'Beispiel: Haustür, Garage und Nebentür mit einem Schlüssel.',
    knopf: 'Sperrschließung zusammenstellen',
    href: MAGTEC_POSITION.sperr.konfigurator,
  },
];

export function MagtecWege({ mitSchema = false, className }: { mitSchema?: boolean; className?: string }) {
  return <SystemWege wege={MAGTEC_WEGE} mitSchema={mitSchema} gruppenWort="Sperrschließung" className={className} />;
}

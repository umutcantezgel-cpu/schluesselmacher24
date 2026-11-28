import { SystemWege, type SystemWeg } from '@/components/zylindersystem/wege';

/*
 * Die zwei Bestellwege für ABUS Magtec.1500 (Paket B28-MAGTEC-01) als große Schaltflächen: Einzelschließung
 * oder gleichschließende Gruppe, mit den Beispielen des Briefings. Auf der Übersicht `/abus-magtec` mit
 * Schema, auf der Seite der gleichschließenden Zylinder kompakt. Ohne Preise und ohne Daten.
 */

const WEGE: readonly SystemWeg[] = [
  {
    art: 'einzel',
    nummer: 'Weg 1',
    titel: 'Einzelschließung',
    satz: 'Jeder Zylinder hat seine eigene Schließung. Die Schlüssel gehören zum jeweiligen Zylinder.',
    beispiel: 'Beispiel: Die Bürotür öffnet nicht mit dem Kellerschlüssel.',
    knopf: 'Einzelschließung zusammenstellen',
    href: '/abus-magtec/einzelschliessung',
  },
  {
    art: 'sperr',
    nummer: 'Weg 2',
    titel: 'Gleichschließende Gruppe',
    satz:
      'Mehrere Zylinder einer Gruppe schließen mit demselben Schlüssel. Die Schlüssel gehören zur Gruppe; mehrere getrennte Gruppen sind möglich.',
    beispiel: 'Beispiel: Haustür, Garage und Nebentür mit einem Schlüssel.',
    knopf: 'Gleichschließende Gruppe zusammenstellen',
    href: '/abus-magtec/gleichschliessend',
  },
];

export function MagtecWege({ mitSchema = false, className }: { mitSchema?: boolean; className?: string }) {
  return <SystemWege wege={WEGE} mitSchema={mitSchema} gruppenWort="Gleichschließend" className={className} />;
}

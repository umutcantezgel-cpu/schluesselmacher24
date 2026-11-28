import { cn } from '@/lib/cn';
import { GlyphSchluessel } from '@/components/visual/glyphen/schluessel';
import { IconProfilzylinder } from '@/components/visual/icons/profilzylinder';

/*
 * Schema der zwei Bestellwege der Zylindersysteme (Pakete B28-PZ88-01, B28-MAGTEC-01) aus vorhandenen
 * Bausteinen: Fach-Icon Profilzylinder und Glyphe Schlüssel. Kein Foto und kein Fotoersatz (R7); die
 * Beispiele sind die des Briefings. Für Screenreader steht die Aussage als Bildbeschreibung, die Bausteine
 * sind verborgen. Der Name des Gruppenwegs folgt dem System (BKS PZ 88: Sperrschließung).
 */

const PILLE =
  'inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-small text-foreground';

/** Einzelschließung: Bürotür und Kellertür, jede mit ihrem eigenen Schlüssel. */
function Einzel() {
  const tueren = [
    { tuer: 'Bürotür', schluessel: 'Büroschlüssel' },
    { tuer: 'Kellertür', schluessel: 'Kellerschlüssel' },
  ];
  return (
    <div
      role="img"
      aria-label="Schema Einzelschließung: Die Bürotür hat ihren eigenen Schlüssel, die Kellertür ihren eigenen. Der Kellerschlüssel öffnet die Bürotür nicht."
    >
      <ul aria-hidden className="grid grid-cols-2 gap-3">
        {tueren.map(({ tuer, schluessel }) => (
          <li key={tuer} className="flex flex-col items-center gap-2 text-center">
            <IconProfilzylinder size={44} className="text-area-strong" />
            <span className="text-small font-semibold text-foreground">{tuer}</span>
            <span className="h-5 w-0.5 bg-area" />
            <span className={PILLE}>
              <GlyphSchluessel size={16} className="text-area-strong" />
              {schluessel}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Gruppe: Haustür, Garage und Nebentür in einer Gruppe, ein gemeinsamer Schlüssel. */
function Sperr({ gruppenWort }: { gruppenWort: string }) {
  const tueren = ['Haustür', 'Garage', 'Nebentür'];
  return (
    <div
      role="img"
      aria-label={`Schema ${gruppenWort}: Haustür, Garage und Nebentür bilden eine Schließgruppe. Ein gemeinsamer Schlüssel öffnet alle drei Türen.`}
    >
      <div aria-hidden>
        <ul className="grid grid-cols-3 gap-2">
          {tueren.map((tuer) => (
            <li key={tuer} className="flex flex-col items-center gap-2 text-center">
              <IconProfilzylinder size={44} className="text-area-strong" />
              <span className="text-small font-semibold text-foreground">{tuer}</span>
            </li>
          ))}
        </ul>
        {/* Klammer unter den drei Türen: eine Gruppe, ein Schlüssel */}
        <div className="mx-[16.5%] mt-2 h-4 rounded-b-lg border-x-2 border-b-2 border-area" />
        <div className="mx-auto h-4 w-0.5 bg-area" />
        <p className="flex justify-center">
          <span className={PILLE}>
            <GlyphSchluessel size={16} className="text-area-strong" />
            Ein Schlüssel für alle drei
          </span>
        </p>
      </div>
    </div>
  );
}

export function SchliessungSchema({
  art,
  gruppenWort = 'Sperrschließung',
  className,
}: {
  art: 'einzel' | 'sperr';
  /** Name des Gruppenwegs in der Bildbeschreibung, etwa „gleichschließende Gruppe“. */
  gruppenWort?: string;
  className?: string;
}) {
  return (
    <figure className={cn('rounded-lg border border-border bg-surface p-4', className)}>
      {art === 'einzel' ? <Einzel /> : <Sperr gruppenWort={gruppenWort} />}
      <figcaption className="mt-3 font-mono text-caption uppercase tracking-label text-foreground-muted">
        {art === 'einzel' ? 'Schema · je Tür ein eigener Schlüssel' : 'Schema · eine Gruppe, ein Schlüssel'}
      </figcaption>
    </figure>
  );
}

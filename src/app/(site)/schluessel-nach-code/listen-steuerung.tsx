import { Field } from '@/components/forms/field';
import { Select } from '@/components/forms/controls';
import { GlyphMenue } from '@/components/visual/glyphen/menue';
import { GlyphSortiment } from '@/components/visual/glyphen/sortiment';
import { cn } from '@/lib/cn';
import { SORTIERUNG_LABEL, type Ansicht, type Sortierung } from './liste-ansicht';

const ANSICHTEN: Array<{ wert: Ansicht; label: string; glyphe: typeof GlyphMenue }> = [
  { wert: 'liste', label: 'Liste', glyphe: GlyphMenue },
  { wert: 'galerie', label: 'Galerie', glyphe: GlyphSortiment },
];

/**
 * Zeile über den Treffern (M3-T02, M3-T03): links „Sortieren“, rechts der Umschalter Liste/Galerie.
 * Der Umschalter ist eine Gruppe aus zwei Knöpfen mit `aria-pressed`, je 44 px hoch.
 */
export function ListenSteuerung({
  sortierungen,
  sortierung,
  onSortierung,
  ansicht,
  onAnsicht,
  className,
}: {
  sortierungen: Sortierung[];
  sortierung: Sortierung;
  onSortierung: (wert: Sortierung) => void;
  ansicht: Ansicht;
  onAnsicht: (wert: Ansicht) => void;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-4', className)}>
      <div className="w-full sm:w-64">
        <Field label="Sortieren">
          {({ id }) => (
            <Select id={id} value={sortierung} onChange={(e) => onSortierung(e.target.value as Sortierung)}>
              {sortierungen.map((wert) => (
                <option key={wert} value={wert}>
                  {SORTIERUNG_LABEL[wert]}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      <div role="group" aria-label="Ansicht" className="inline-flex gap-1 rounded-knopf border border-border p-1">
        {ANSICHTEN.map(({ wert, label, glyphe: Glyphe }) => {
          const aktiv = ansicht === wert;
          return (
            <button
              key={wert}
              type="button"
              aria-pressed={aktiv}
              onClick={() => onAnsicht(wert)}
              className={cn(
                'inline-flex min-h-touch items-center gap-2 rounded-feld px-3 text-small font-semibold transition-colors duration-quick ease-standard focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring',
                aktiv ? 'bg-accent-soft text-accent' : 'text-foreground-muted hover:text-foreground',
              )}
            >
              <Glyphe size={16} aria-hidden="true" />
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

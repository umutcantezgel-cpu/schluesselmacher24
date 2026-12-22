import type { MedienId } from '@/bilder/medienstellen';
import { Medienbild } from '@/components/ui/medienbild';
import { cn } from '@/lib/cn';

/** Die Schlösser aus der Einleitung der Seite (REQ-12), je mit dem vorhandenen Bild bis zur Lieferung (REQ-19). */
export const CODE_SCHLOESSER: ReadonlyArray<{ id: MedienId; statt: string; name: string }> = [
  { id: 'M01', statt: 'K22', name: 'Haustür' },
  { id: 'M02', statt: 'C05', name: 'Briefkasten' },
  { id: 'M03', statt: 'K26', name: 'Vorhangschloss' },
  { id: 'M04', statt: 'R12', name: 'Spind' },
];

const SIZES = '(min-width: 1024px) 270px, (min-width: 640px) 25vw, 45vw';

/** Bilder der Schlösser, für die ein Code üblich ist: am Telefon zwei je Zeile, `nebeneinander` ab 640 px alle vier. */
export function CodeSchloesser({ nebeneinander = false, className }: { nebeneinander?: boolean; className?: string }) {
  return (
    <div className={className}>
      <h3 className="text-title-sm font-semibold text-foreground">Typische Schlösser mit Code</h3>
      <ul className={cn('mt-4 grid grid-cols-2 gap-4', nebeneinander && 'sm:grid-cols-4')}>
        {CODE_SCHLOESSER.map(({ id, statt, name }) => (
          <li key={id} className="min-w-0">
            <Medienbild id={id} statt={statt} sizes={SIZES} ohneZeile />
            <p className="mt-2 text-small font-semibold text-foreground">{name}</p>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-caption text-foreground-muted">Symbolbilder</p>
    </div>
  );
}

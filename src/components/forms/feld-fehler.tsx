import { GlyphWarnung } from '@/components/visual/glyphen/warnung';
import { scrollVerhalten } from '@/lib/bewegung';

/** Meldung an einer Auswahl, gleich wie unter einem Eingabefeld (`Field`). */
export function FeldFehler({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <p role="alert" className="flex items-start gap-1.5 text-small font-semibold text-danger">
      <GlyphWarnung size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
      <span className="min-w-0">{text}</span>
    </p>
  );
}

/** Die verborgene Dateiauswahl zählt nicht: An einem Upload-Feld bekommt der erste Knopf den Fokus. */
const BEDIENBAR = 'input:not([type="file"]):not(:disabled), select:not(:disabled), textarea, button:not(:disabled)';

/**
 * Fokus auf das Feld mit der Lücke (`data-feld`, sonst das Upload-Feld dieser Kennung) und in die Mitte des
 * Bildes: Am Rand läge es unter dem Fortschrittsband oder der festen Leiste.
 */
export function feldFokussieren(feld: string): void {
  const bereich =
    document.querySelector<HTMLElement>(`[data-feld="${feld}"]`) ?? document.getElementById(`${feld}-gallery`)?.parentElement;
  const ziel = bereich?.matches(BEDIENBAR) ? bereich : bereich?.querySelector<HTMLElement>(BEDIENBAR);
  if (!ziel) return;
  ziel.focus({ preventScroll: true });
  ziel.scrollIntoView({ block: 'center', behavior: scrollVerhalten() });
}

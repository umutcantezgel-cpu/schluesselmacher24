import { GlyphTelefon } from '@/components/visual/glyphen/telefon';
import { cn } from '@/lib/cn';
import { erreichbarkeit } from '@/lib/erreichbarkeit';
import { kontakt } from '@/lib/rechtliches/firma';
import { telefonLink } from '@/lib/telefon';
import type { Settings } from '@/lib/types';

/*
 * Kontaktkarte im Kopf der Shop-Listen (Dokument 10, Abschnitte 3.2 und 4.1): steht rechts in der Bildspalte,
 * mobil unter der Einleitung. Erreichbarkeit nur im Wortlaut der Einstellungen (R9), Nummer aus den
 * Firmendaten (G9). Ohne veröffentlichte Nummer bleibt nur die Erreichbarkeit stehen.
 */

export interface KontaktKarteProps {
  settings: Pick<Settings, 'company' | 'reachability'>;
  className?: string;
}

export function KontaktKarte({ settings, className }: KontaktKarteProps) {
  const erreichbar = erreichbarkeit(settings);
  const { telefon } = kontakt(settings.company);
  const href = telefonLink(telefon);
  return (
    <aside aria-label="Kontakt" className={cn('rounded-karte bg-surface-muted p-5 lg:ml-auto lg:max-w-[387px]', className)}>
      <div className="flex items-start gap-3">
        <GlyphTelefon size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-accent" />
        <div className="min-w-0">
          <p className="text-body font-bold text-foreground">{erreichbar.kernaussage}</p>
          {erreichbar.zeilen.length > 0 && (
            <ul className="mt-1 space-y-1">
              {erreichbar.zeilen.map((zeile) => (
                <li key={zeile} className="text-small text-foreground-muted">
                  {zeile}
                </li>
              ))}
            </ul>
          )}
          {telefon && href && (
            <a
              href={href}
              className="mt-3 inline-flex min-h-touch items-center text-lead font-semibold tabular-nums text-foreground underline decoration-1 underline-offset-[3px] hover:decoration-2"
            >
              {telefon}
            </a>
          )}
        </div>
      </div>
    </aside>
  );
}

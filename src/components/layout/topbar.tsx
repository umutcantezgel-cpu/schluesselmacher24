import { GlyphKalender } from '@/components/visual/glyphen/kalender';
import { GlyphTelefon } from '@/components/visual/glyphen/telefon';
import { GlyphUhr } from '@/components/visual/glyphen/uhr';

/**
 * Topbar (Dokument 07, Abschnitt 1; Dokument 11, Abschnitt 2): dunkles Band über dem Kopf mit der
 * Erreichbarkeit im Wortlaut der Einstellungen (R9, FA-23); nichts davon steht fest im Code.
 * Telefon und Tablet: eine Zeile, 44 px, Kernaussage links, Nummer als Telefonlink rechts.
 * Desktop (ab 1024 px): 36 px, Kernaussage und die Zeilen als Felder mit Trennlinien; die erste Zeile
 * (Notdienst) ist der Telefonlink. Die Felder teilen sich die Breite nach ihrem Inhalt, damit jede Zeile
 * ungekürzt in einer Zeile steht. Ohne veröffentlichte Nummer entfällt der Link, der Wortlaut bleibt.
 */

export interface TopbarProps {
  /** Kernaussage der Erreichbarkeit (`erreichbarkeit(settings).kernaussage`). */
  kernaussage: string;
  /** Weitere Zeilen im Wortlaut der Einstellungen (`erreichbarkeit(settings).zeilen`). */
  zeilen: readonly string[];
  /** Telefon aus `kontakt(settings.company)`; ohne `href` entfällt der Telefonlink. */
  telefon?: { anzeige: string; href: string | null } | null;
}

const FELD = 'flex flex-auto items-center justify-center gap-2 whitespace-nowrap px-4';

export function Topbar({ kernaussage, zeilen, telefon }: TopbarProps) {
  const anruf = telefon?.href ? { href: telefon.href, anzeige: telefon.anzeige } : null;

  return (
    <div role="region" aria-label="Erreichbarkeit" data-nicht-drucken="" data-topbar="" className="flaeche-dunkel pt-safe">
      {/* Telefon und Tablet: Kernaussage und Telefonnummer, ohne Glyphen (Dokument 11, Abschnitt 2) */}
      <div className="shell flex h-11 items-center justify-between gap-4 text-caption font-semibold max-[359px]:px-4 lg:hidden">
        <p className="min-w-0 text-foreground">{kernaussage}</p>
        {anruf && (
          <a
            href={anruf.href}
            aria-label={`Anrufen: ${anruf.anzeige}`}
            className="-mr-2 inline-flex min-h-touch shrink-0 items-center rounded-knopf px-2 tabular-nums text-accent zeiger:hover:underline"
          >
            {anruf.anzeige}
          </a>
        )}
      </div>

      {/* Desktop: drei Felder mit 1-px-Trennlinien (Dokument 07, Abschnitt 1) */}
      <ul className="shell hidden h-9 items-stretch divide-x divide-border text-caption font-semibold text-foreground lg:flex">
        <li className={FELD}>
          <GlyphUhr size={16} aria-hidden="true" />
          {kernaussage}
        </li>
        {zeilen.map((zeile, index) => (
          <li key={`${index}-${zeile}`} className={FELD}>
            {index === 0 && anruf ? (
              <a
                href={anruf.href}
                className="inline-flex min-h-touch items-center gap-2 rounded-knopf text-accent zeiger:hover:underline"
              >
                <GlyphTelefon size={16} aria-hidden="true" />
                {zeile}
                <span className="sr-only">, anrufen: {anruf.anzeige}</span>
              </a>
            ) : (
              <>
                {index === 0 ? <GlyphTelefon size={16} aria-hidden="true" /> : <GlyphKalender size={16} aria-hidden="true" />}
                {zeile}
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

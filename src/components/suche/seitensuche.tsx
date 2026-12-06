'use client';

import { useEffect, useId, useMemo, useState, type KeyboardEvent } from 'react';

import { GlyphSuche } from '@/components/visual/glyphen/suche';
import { motionStyle } from '@/components/visual/motion/motion-style';
import { cn } from '@/lib/cn';
import type { SucheEintrag, SucheGruppe } from '@/lib/suche';

/**
 * Seitensuche mit Vorschlägen (Paket S1, Fusionslauf F2). Ohne JavaScript ist es ein Formular an `/suche`.
 * Mit JavaScript: Vorschläge ab zwei Zeichen (120 ms Verzögerung), Combobox nach WAI-ARIA 1.2.
 * Varianten: `kopf` (Desktop im Kopf), `mobil` (Suchzeile unter dem mobilen Kopf), `menue` (oben im Menü).
 */
export interface SeitensucheProps {
  variante: 'kopf' | 'mobil' | 'menue';
  className?: string;
}

type SucheModul = typeof import('@/lib/suche');

/** Nächster markierter Vorschlag nach Pfeiltaste; `-1` ist keiner. Ohne Vorschläge bleibt es bei `-1`. */
export function naechsterAktiv(aktiv: number, anzahl: number, taste: string): number {
  if (anzahl === 0) return -1;
  if (taste === 'ArrowDown') return aktiv >= anzahl - 1 ? 0 : aktiv + 1;
  if (taste === 'ArrowUp') return aktiv <= 0 ? anzahl - 1 : aktiv - 1;
  return aktiv;
}

/** Was Escape tut: erst die Liste schließen, dann die Eingabe leeren. */
export function escapeAktion(offen: boolean, eingabe: string): 'schliessen' | 'leeren' | 'nichts' {
  if (offen) return 'schliessen';
  return eingabe !== '' ? 'leeren' : 'nichts';
}

/** Meldung für Hilfstechnik (aria-live); leer, solange keine Liste offen ist. */
export function statusMeldung(offen: boolean, bereit: boolean, anzahl: number, eingabe: string): string {
  if (!offen || eingabe.trim().length < 2) return '';
  if (!bereit) return 'Vorschläge werden geladen.';
  if (anzahl === 1) return '1 Vorschlag';
  if (anzahl > 1) return `${anzahl} Vorschläge`;
  return `Keine Vorschläge für „${eingabe.trim()}“. Drücken Sie Enter für alle Ergebnisse oder rufen Sie uns an.`;
}

export function Seitensuche({ variante, className }: SeitensucheProps) {
  const basis = useId();
  const feldId = `${basis}-feld`;
  const listeId = `${basis}-liste`;
  const optionId = (i: number) => `${basis}-vorschlag-${i}`;

  const [eingabe, setEingabe] = useState('');
  const [verzoegert, setVerzoegert] = useState('');
  const [offen, setOffen] = useState(false);
  const [aktiv, setAktiv] = useState(-1);
  const [modul, setModul] = useState<SucheModul | null>(null);
  const [index, setIndex] = useState<SucheEintrag[] | null>(null);
  const [angefragt, setAngefragt] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setVerzoegert(eingabe), 120);
    return () => window.clearTimeout(timer);
  }, [eingabe]);

  /** Der Index lädt erst beim ersten Fokus oder Tippen nach (dynamischer Import). */
  function ladeVorschlaege() {
    if (angefragt) return;
    setAngefragt(true);
    import('@/lib/suche')
      .then(async (m) => {
        const daten = await m.ladeIndex();
        setIndex(daten);
        setModul(m);
      })
      .catch(() => setAngefragt(false));
  }

  const { gruppen, alle }: { gruppen: SucheGruppe[]; alle: SucheEintrag[] } = useMemo(() => {
    if (!modul || !index) return { gruppen: [], alle: [] };
    const ergebnis = modul.sucheGruppen(index, verzoegert);
    return { gruppen: ergebnis, alle: ergebnis.flatMap((g) => g.treffer) };
  }, [modul, index, verzoegert]);

  const listeOffen = offen && eingabe.trim().length >= 2;
  const markierterEintrag = listeOffen && aktiv >= 0 ? alle[aktiv] : undefined;

  function taste(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (alle.length === 0) return;
      e.preventDefault();
      setOffen(true);
      setAktiv(naechsterAktiv(aktiv, alle.length, e.key));
      return;
    }
    if (e.key === 'Escape') {
      const aktion = escapeAktion(offen, eingabe);
      if (aktion === 'nichts') return;
      e.preventDefault();
      setAktiv(-1);
      if (aktion === 'schliessen') {
        setOffen(false);
      } else {
        setEingabe('');
        setVerzoegert('');
      }
      return;
    }
    if (e.key === 'Enter' && markierterEintrag) {
      // Enter öffnet den markierten Vorschlag; ohne Markierung sendet das Formular die Suche.
      e.preventDefault();
      window.location.assign(markierterEintrag.href);
    }
  }

  const segmente = (titel: string) => (modul ? modul.markiere(titel, verzoegert) : [{ text: titel, treffer: false }]);

  return (
    <form
      role="search"
      action="/suche"
      method="get"
      className={cn('relative w-full', variante === 'kopf' && 'max-w-[560px]', className)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setOffen(false);
          setAktiv(-1);
        }
      }}
    >
      <label htmlFor={feldId} className="sr-only">
        Website durchsuchen
      </label>
      <input
        id={feldId}
        type="search"
        name="q"
        role="combobox"
        value={eingabe}
        onChange={(e) => {
          setEingabe(e.target.value);
          setOffen(true);
          setAktiv(-1);
          ladeVorschlaege();
        }}
        onFocus={ladeVorschlaege}
        onKeyDown={taste}
        aria-expanded={listeOffen}
        aria-controls={listeId}
        aria-autocomplete="list"
        aria-activedescendant={markierterEintrag ? optionId(aktiv) : undefined}
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="search"
        placeholder="Wonach suchen Sie? Zum Beispiel Autoschlüssel oder Zylinder"
        className={cn(
          'w-full rounded-feld border border-input bg-surface text-foreground placeholder:text-foreground-subtle zeiger:hover:border-foreground-muted focus-visible:border-ring',
          'transition-[border-color,box-shadow] duration-quick ease-standard',
          variante === 'kopf' ? 'h-14 pl-5 pr-14 text-[1.125rem]' : 'h-12 pl-12 pr-4 text-eingabe',
        )}
      />
      <button
        type="submit"
        aria-label="Suchen"
        className={cn(
          'absolute top-1/2 inline-flex -translate-y-1/2 items-center justify-center rounded-knopf text-foreground',
          variante === 'kopf' ? 'right-1 h-12 w-12' : 'left-0.5 h-11 w-11',
        )}
      >
        <GlyphSuche size={24} aria-hidden="true" />
      </button>

      <p aria-live="polite" className="sr-only">
        {statusMeldung(offen, modul !== null, alle.length, verzoegert)}
      </p>

      <div
        className={cn(
          'sm24-aufklappen absolute left-0 right-0 top-full z-overlay mt-2 max-h-[70vh] overflow-y-auto rounded-feld border border-border bg-surface py-1 shadow-overlay',
          !listeOffen && 'hidden',
        )}
      >
        {listeOffen && !modul && <p className="px-4 py-3 text-small text-foreground-muted">Vorschläge werden geladen.</p>}
        {listeOffen && modul && alle.length === 0 && verzoegert.trim().length >= 2 && (
          <p className="px-4 py-3 text-small text-foreground-muted">
            Keine Vorschläge für „{verzoegert.trim()}“. Drücken Sie Enter für alle Ergebnisse oder rufen Sie uns an.
          </p>
        )}
        <div id={listeId} role="listbox" aria-label="Vorschläge">
          {gruppen.map((gruppe) => (
            <div key={gruppe.bereich} role="group" aria-label={gruppe.bereich}>
              <p className="px-4 pb-1 pt-3 text-caption text-foreground-muted">{gruppe.bereich}</p>
              {gruppe.treffer.map((treffer) => {
                const i = alle.indexOf(treffer);
                const istAktiv = listeOffen && i === aktiv;
                return (
                  <a
                    key={optionId(i)}
                    id={optionId(i)}
                    role="option"
                    aria-selected={istAktiv}
                    href={treffer.href}
                    style={motionStyle(Math.min(i, 10) * 0.025, 0.24)}
                    className={cn(
                      'sm24-option-ein mx-1 flex min-h-12 items-center rounded-knopf px-3 py-2 text-body text-foreground no-underline',
                      istAktiv ? 'bg-surface-muted' : 'zeiger:hover:bg-surface-muted',
                    )}
                  >
                    <span>
                      {segmente(treffer.titel).map((teil, k) =>
                        teil.treffer ? (
                          <strong key={k} className="font-bold">
                            {teil.text}
                          </strong>
                        ) : (
                          <span key={k}>{teil.text}</span>
                        ),
                      )}
                    </span>
                  </a>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}

'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

import { TextInput } from '@/components/forms/controls';
import { escapeAktion, naechsterAktiv } from '@/components/suche/seitensuche';
import { GlyphHaken } from '@/components/visual/glyphen/haken';
import { GlyphWinkelUnten } from '@/components/visual/glyphen/winkel-unten';
import { useHydrated } from '@/lib/client-state';
import { cn } from '@/lib/cn';
import { slugify } from '@/lib/slug';

/*
 * Durchsuchbare Auswahl (REQ-14): Combobox nach WAI-ARIA 1.2 mit Tastatur wie die Seitensuche. Tippen grenzt die Liste
 * ein, Pfeiltasten markieren, Enter oder Tab übernimmt, Escape schließt. Der Eintrag `immerAmEnde` steht auch ohne
 * Treffer da. Eigener Text bleibt stehen, die Auswahl sperrt also nie. Ohne JavaScript ist es ein normales Eingabefeld.
 */
export interface AuswahlSucheProps {
  /** Kennungen aus `Field` (Beschriftung, Hinweis, Fehler). */
  id: string;
  describedBy?: string;
  invalid?: boolean;
  /** Name der Liste für Vorlesegeräte, etwa „Hersteller“. */
  listenName: string;
  optionen: readonly string[];
  /** Letzter Eintrag, unabhängig von der Eingabe immer sichtbar. */
  immerAmEnde: string;
  /** Gewählter Eintrag oder eigener Text. */
  value: string;
  onChange: (value: string) => void;
  maxLength?: number;
}

/** Vergleichsform: Groß- und Kleinschreibung, Bindestriche und Leerzeichen egal, „wächter“, „waechter“ und „wachter“ gleich. */
function vergleichsform(text: string): string {
  return slugify(text).replaceAll('-', '').replace(/([aou])e/g, '$1');
}

/** Einträge, die den Suchtext enthalten; ohne Suchtext alle. */
export function passendeEintraege(optionen: readonly string[], suchtext: string): string[] {
  const gesucht = vergleichsform(suchtext);
  return optionen.filter((eintrag) => vergleichsform(eintrag).includes(gesucht));
}

export function AuswahlSuche({
  id,
  describedBy,
  invalid,
  listenName,
  optionen,
  immerAmEnde,
  value,
  onChange,
  maxLength,
}: AuswahlSucheProps) {
  const basis = useId();
  const listeId = `${basis}-liste`;
  const optionId = (i: number) => `${basis}-eintrag-${i}`;
  const feld = useRef<HTMLInputElement>(null);
  const hydriert = useHydrated();

  const [offen, setOffen] = useState(false);
  const [aktiv, setAktiv] = useState(-1);
  // Nur Getipptes grenzt ein: Wer mit gewähltem Eintrag wieder öffnet, sieht die ganze Liste.
  const [getippt, setGetippt] = useState(false);

  const treffer = passendeEintraege(optionen, getippt ? value : '');
  const eintraege = [...treffer, immerAmEnde];
  const aktivId = offen && aktiv >= 0 ? optionId(aktiv) : undefined;

  useEffect(() => {
    if (aktivId) document.getElementById(aktivId)?.scrollIntoView({ block: 'nearest' });
  }, [aktivId]);

  function schliessen() {
    setOffen(false);
    setAktiv(-1);
  }

  /** Öffnet mit dem gewählten Eintrag als Markierung, sonst mit `ersatz`. */
  function oeffnen(ersatz = -1) {
    const gewaehlt = eintraege.indexOf(value);
    setAktiv(gewaehlt >= 0 ? gewaehlt : ersatz);
    setOffen(true);
  }

  function waehlen(eintrag: string) {
    onChange(eintrag);
    setGetippt(false);
    schliessen();
  }

  function verlassen() {
    schliessen();
    // „wilka“ oder „burg wächter“ meint den Eintrag der Liste und bekommt dessen Schreibweise.
    const gemeint = [...optionen, immerAmEnde].find((eintrag) => vergleichsform(eintrag) === vergleichsform(value));
    if (gemeint) {
      setGetippt(false);
      if (gemeint !== value) onChange(gemeint);
    }
  }

  function taste(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (offen) setAktiv(naechsterAktiv(aktiv, eintraege.length, e.key));
      else oeffnen(naechsterAktiv(-1, eintraege.length, e.key));
      return;
    }
    if (e.key === 'Escape') {
      const aktion = escapeAktion(offen, value);
      if (aktion === 'nichts') return;
      e.preventDefault();
      if (aktion === 'schliessen') schliessen();
      else onChange('');
      return;
    }
    if (!offen || (e.key !== 'Enter' && e.key !== 'Tab')) return;
    // Enter nimmt auch den einzigen Treffer ohne Pfeiltaste; Tab nimmt nur die Markierung und geht weiter.
    const einziger = e.key === 'Enter' && getippt && treffer.length === 1 ? treffer[0] : undefined;
    const ziel = aktiv >= 0 ? eintraege[aktiv] : einziger;
    if (e.key === 'Enter') e.preventDefault();
    if (ziel) waehlen(ziel);
    else schliessen();
  }

  return (
    <div
      className="relative"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) verlassen();
      }}
    >
      <TextInput
        ref={feld}
        id={id}
        invalid={invalid}
        aria-describedby={describedBy}
        maxLength={maxLength}
        autoComplete="off"
        spellCheck={false}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setGetippt(true);
          setAktiv(-1);
          setOffen(true);
        }}
        {...(hydriert && {
          role: 'combobox',
          'aria-expanded': offen,
          'aria-controls': listeId,
          'aria-autocomplete': 'list',
          'aria-activedescendant': aktivId,
          placeholder: 'Auswählen oder tippen',
          className: 'pr-12',
          onKeyDown: taste,
          onClick: () => {
            if (!offen) oeffnen();
          },
        })}
      />
      {hydriert && (
        <>
          {/* Nicht in der Tab-Folge: Am Feld öffnen die Pfeiltasten die Liste (WAI-ARIA-Muster). */}
          <button
            type="button"
            tabIndex={-1}
            aria-label={`${listenName}: Liste ${offen ? 'schließen' : 'öffnen'}`}
            aria-expanded={offen}
            aria-controls={listeId}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              feld.current?.focus();
              if (offen) schliessen();
              else oeffnen();
            }}
            className="absolute right-0 top-0 inline-flex size-12 items-center justify-center rounded-feld text-foreground-muted"
          >
            <GlyphWinkelUnten size={20} aria-hidden="true" />
          </button>

          <p aria-live="polite" className="sr-only">
            {offen && getippt ? `${treffer.length} Treffer. Am Ende der Liste: ${immerAmEnde}.` : ''}
          </p>

          {/* Mausdruck in der Liste nimmt dem Feld nicht den Fokus, sonst schlösse sie vor dem Klick. */}
          <div
            onMouseDown={(e) => e.preventDefault()}
            className={cn(
              'sm24-aufklappen absolute inset-x-0 top-full z-overlay mt-2 max-h-72 scroll-pb-20 overflow-y-auto overscroll-contain rounded-feld border border-border bg-surface pt-1 shadow-overlay',
              !offen && 'hidden',
            )}
          >
            {offen && treffer.length === 0 && (
              <p className="break-words px-3.5 py-3 text-small text-foreground-muted">„{value.trim()}“ steht nicht in der Liste.</p>
            )}
            <ul id={listeId} role="listbox" aria-label={listenName}>
              {offen &&
                eintraege.map((eintrag, i) => (
                  <li
                    key={eintrag}
                    id={optionId(i)}
                    role="option"
                    aria-selected={i === aktiv}
                    onClick={() => waehlen(eintrag)}
                    className={cn(
                      'flex min-h-touch cursor-pointer items-center justify-between gap-3 px-3.5 py-2 text-body text-foreground',
                      i === aktiv ? 'bg-surface-muted outline-2 -outline-offset-2 outline-ring' : 'bg-surface zeiger:hover:bg-surface-muted',
                      eintrag === immerAmEnde && 'sticky bottom-0 border-t border-border font-semibold',
                    )}
                  >
                    {eintrag}
                    {eintrag === value && <GlyphHaken size={20} aria-hidden="true" className="shrink-0 text-accent" />}
                  </li>
                ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}

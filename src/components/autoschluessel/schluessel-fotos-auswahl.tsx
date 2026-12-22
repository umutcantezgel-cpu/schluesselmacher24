'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

import { Select } from '@/components/forms/controls';
import { Button } from '@/components/ui/button';
import { GlyphBildHochladen } from '@/components/visual/glyphen/bild-hochladen';
import { GlyphWarnung } from '@/components/visual/glyphen/warnung';

/* ==========================================================================
   Alle Schlüsselfotos auf einmal auswählen (REQ-07)
   Die Dateiauswahl gibt Fotos in einer Reihenfolge zurück, die der Kunde nicht sieht. Darum entscheidet er
   die Zuordnung selbst: Jedes Foto steht mit Vorschau und Auswahl „zeigt Seite 1 / Seite 2 / Spitze“ da.
   Hochgeladen wird erst danach, denn der Server speichert den Steckplatz mit der Datei (FA-KERN-02).
   ========================================================================== */

export interface Fotoplatz<P extends string> {
  platz: P;
  /** Kurzer Name der Ansicht, etwa „Seite 2“. */
  name: string;
}

/** Meldung, wenn die Zahl der gewählten Dateien nicht zu den Plätzen passt; sonst `null`. */
export function auswahlFehler(anzahl: number, plaetze: number): string | null {
  if (anzahl === plaetze) return null;
  return `Sie haben ${anzahl} ${anzahl === 1 ? 'Datei' : 'Dateien'} gewählt. Bitte wählen Sie genau ${plaetze} Fotos aus oder fügen Sie die Fotos unten einzeln hinzu.`;
}

/** Gibt dem Foto an `stelle` die Ansicht `platz`; das Foto, das sie bisher hatte, bekommt dafür seine. */
export function ansichtTauschen<P extends string>(zuordnung: readonly P[], stelle: number, platz: P): P[] {
  const bisher = zuordnung[stelle];
  return zuordnung.map((ansicht, i) => (i === stelle ? platz : ansicht === platz ? bisher : ansicht));
}

interface Auswahl<P extends string> {
  bilder: Array<{ datei: File; url: string }>;
  zuordnung: P[];
}

function urlsFreigeben(bilder: ReadonlyArray<{ url: string }>) {
  for (const { url } of bilder) URL.revokeObjectURL(url);
}

export interface SchluesselFotoAuswahlProps<P extends string> {
  id: string;
  plaetze: ReadonlyArray<Fotoplatz<P>>;
  /** Je Ansicht das zugeordnete Foto, in der Reihenfolge der Plätze. */
  onUebernehmen: (fotos: Array<{ platz: P; datei: File }>) => void;
}

export function SchluesselFotoAuswahl<P extends string>({ id, plaetze, onUebernehmen }: SchluesselFotoAuswahlProps<P>) {
  const eingabeRef = useRef<HTMLInputElement>(null);
  const knopfRef = useRef<HTMLButtonElement>(null);
  const titelRef = useRef<HTMLParagraphElement>(null);
  const [auswahl, setAuswahl] = useState<Auswahl<P> | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const bilder = auswahl?.bilder;

  // Neue Auswahl: Fokus auf die Frage darunter. Beim Schließen und Verlassen die Vorschauen freigeben.
  useEffect(() => {
    if (!bilder) return;
    titelRef.current?.focus();
    return () => urlsFreigeben(bilder);
  }, [bilder]);

  function gewaehlt(eingabe: HTMLInputElement) {
    const dateien = Array.from(eingabe.files ?? []);
    eingabe.value = '';
    if (dateien.length === 0) return;
    const meldung = auswahlFehler(dateien.length, plaetze.length);
    setFehler(meldung);
    setAuswahl(
      meldung
        ? null
        : { bilder: dateien.map((datei) => ({ datei, url: URL.createObjectURL(datei) })), zuordnung: plaetze.map(({ platz }) => platz) },
    );
  }

  function schliessen() {
    setAuswahl(null);
    knopfRef.current?.focus();
  }

  function uebernehmen({ bilder: fotos, zuordnung }: Auswahl<P>) {
    onUebernehmen(plaetze.map(({ platz }) => ({ platz, datei: fotos[zuordnung.indexOf(platz)].datei })));
    schliessen();
  }

  return (
    <div className="space-y-3">
      <Button ref={knopfRef} type="button" variant="outline" className="max-sm:w-full" onClick={() => eingabeRef.current?.click()}>
        <GlyphBildHochladen size={18} aria-hidden />
        Alle drei Fotos auf einmal auswählen
      </Button>
      <input
        ref={eingabeRef}
        id={id}
        type="file"
        accept="image/*"
        multiple
        tabIndex={-1}
        aria-label="Alle drei Fotos auf einmal auswählen"
        className="sr-only"
        onChange={(e) => gewaehlt(e.currentTarget)}
      />

      {fehler && (
        <p role="alert" className="flex items-start gap-1.5 text-small font-semibold text-danger">
          <GlyphWarnung size={16} aria-hidden className="mt-px shrink-0" />
          <span>{fehler}</span>
        </p>
      )}

      {auswahl && (
        <div role="group" aria-labelledby={`${id}-titel`} className="rounded-karte bg-surface-muted p-4 sm:p-5">
          <p ref={titelRef} id={`${id}-titel`} tabIndex={-1} className="text-body font-semibold text-foreground">
            Welches Foto zeigt was?
          </p>
          <p className="mt-1 text-small leading-relaxed text-foreground-muted">
            Prüfen Sie die Zuordnung. Wählen Sie bei einem Foto eine andere Ansicht, tauschen die beiden Fotos ihren Platz.
          </p>
          <ul className="mt-4 space-y-3">
            {auswahl.bilder.map((bild, stelle) => (
              <li key={bild.url} className="flex items-center gap-3 rounded-feld border border-border bg-surface p-3">
                <span className="relative size-20 shrink-0 overflow-hidden rounded-feld bg-surface-muted">
                  <Image src={bild.url} alt="" fill className="object-cover" unoptimized />
                </span>
                <label className="min-w-0 flex-1">
                  <span className="mb-1 block truncate text-small text-foreground-muted">{bild.datei.name} zeigt</span>
                  <Select
                    value={auswahl.zuordnung[stelle]}
                    onChange={(e) => setAuswahl({ ...auswahl, zuordnung: ansichtTauschen(auswahl.zuordnung, stelle, e.target.value as P) })}
                  >
                    {plaetze.map(({ platz, name }) => (
                      <option key={platz} value={platz}>
                        {name}
                      </option>
                    ))}
                  </Select>
                </label>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Button type="button" onClick={() => uebernehmen(auswahl)}>
              Fotos so übernehmen
            </Button>
            <Button type="button" variant="ghost" onClick={schliessen}>
              Abbrechen
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

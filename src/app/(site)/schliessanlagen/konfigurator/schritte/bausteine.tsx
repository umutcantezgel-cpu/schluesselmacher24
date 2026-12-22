'use client';

import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';

import type { FlowState } from '@/lib/flow/use-flow';
import type { ProjectData } from '@/lib/projektanfrage/schliessanlage-daten';
import type { InfoHint } from '@/lib/types';
import { scrollVerhalten } from '@/lib/bewegung';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/button';
import { EntfernenKnopf } from '@/components/ui/entfernen-knopf';
import { InfoTip } from '@/components/ui/info-tip';
import { GlyphPlus } from '@/components/visual/glyphen/plus';

export type Ablauf = FlowState<ProjectData>;

export function newUid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/** Frage mit Überschrift, optionaler Erklärung und Auswahlflächen. */
export function Question({
  title,
  hint,
  info,
  required = false,
  children,
}: {
  title: string;
  hint?: string;
  info?: InfoHint;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1">
        <span className="inline-flex flex-wrap items-center gap-2 align-middle">
          <span className="text-small font-semibold text-foreground">
            {title}
            {required && (
              <span className="ml-1 text-danger" aria-hidden>
                *
              </span>
            )}
            {required && <span className="sr-only"> (Pflichtangabe)</span>}
          </span>
          {info && <InfoTip hint={info} />}
        </span>
      </legend>
      {hint && <p className="mb-3 text-small leading-snug text-foreground-muted">{hint}</p>}
      <div className="mt-2 grid gap-2.5">{children}</div>
    </fieldset>
  );
}

/**
 * Fokus in Listen (REQ-43d, REQ-43i): Eine neue Zeile rollt ins Bild und nimmt den Fokus in ihr erstes Feld, nach dem
 * Entfernen geht er auf die Überschrift der Liste statt verloren.
 */
export function useZeilenFokus() {
  const [neu, setNeu] = useState('');
  const kopf = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const feld = neu ? document.getElementById(neu)?.querySelector('input') : null;
    if (!feld) return;
    feld.focus({ preventScroll: true });
    feld.scrollIntoView({ block: 'center', behavior: scrollVerhalten() });
  }, [neu]);
  return { kopf, aufNeueZeile: setNeu, aufKopf: () => kopf.current?.focus() };
}

/**
 * Kopf einer Liste: Überschrift mit Anzahl links, Hinzufügen rechts, am Telefon über die volle Breite. Ist die Liste
 * voll, steht statt des Knopfs der Grund (`voll`).
 */
export function ListenKopf({
  titel,
  kopf,
  hinzufuegen,
  onHinzufuegen,
  voll,
  info,
}: {
  titel: string;
  kopf: RefObject<HTMLHeadingElement | null>;
  hinzufuegen: string;
  onHinzufuegen: () => void;
  voll?: string;
  info?: InfoHint;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        <h3 ref={kopf} tabIndex={-1} className="text-title-sm font-bold text-foreground">
          {titel}
        </h3>
        {info && <InfoTip hint={info} />}
      </div>
      {voll ? (
        <p className="text-small text-foreground-muted">{voll}</p>
      ) : (
        <Hinzufuegen onClick={onHinzufuegen} className="w-full sm:w-auto">
          {hinzufuegen}
        </Hinzufuegen>
      )}
    </div>
  );
}

/** Zeile hinzufügen: immer als Umrissknopf, damit „Fertig, weiter“ der einzige Hauptknopf bleibt (REQ-43g). */
export function Hinzufuegen({ onClick, className, children }: { onClick: () => void; className?: string; children: ReactNode }) {
  return (
    <Button variant="outline" onClick={onClick} className={className}>
      <GlyphPlus size={17} />
      {children}
    </Button>
  );
}

/**
 * Eine Zeile der Türliste oder der Schlüssel mit Nummer und Entfernen. Entfernen steht in der Tab-Folge nach den
 * Feldern; bis 1279 px sitzt es oben rechts neben der Nummer, darüber am Ende der Feldreihe.
 */
export function ListRow({
  id,
  title,
  onRemove,
  removeLabel,
  canRemove,
  children,
}: {
  id: string;
  title: string;
  onRemove: () => void;
  removeLabel: string;
  canRemove: boolean;
  children: ReactNode;
}) {
  return (
    <li id={id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 border-t border-border pt-4">
      <p className="text-small font-semibold text-foreground-muted">{title}</p>
      <div className={cn('col-span-2 row-start-2 min-w-0', canRemove && 'xl:col-span-1')}>{children}</div>
      {canRemove && (
        <EntfernenKnopf
          kompakt
          gegenstand={removeLabel}
          onClick={onRemove}
          className="col-start-2 row-start-1 xl:row-start-2 xl:mt-[1.9rem] xl:min-h-12 xl:self-start"
        />
      )}
    </li>
  );
}

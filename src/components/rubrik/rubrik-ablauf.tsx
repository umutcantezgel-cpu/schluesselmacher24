import { createElement, type ComponentType, type ReactNode } from 'react';

import { Section, SectionHeading } from '@/components/layout/section';
import { SchrittPillen } from '@/components/ui/schritt-pillen';
import { Zahlkreis } from '@/components/ui/zahlkreis';
import { fachIconKomponente } from '@/components/visual/fach-icon';
import { GlyphDokument } from '@/components/visual/glyphen/dokument';
import type { IconProps } from '@/components/visual/icons/icon-base';
import type { Rubrik } from '@/lib/types';

/** Glyphen, die ein Ablaufschritt statt eines Fach-Icons tragen darf (RUBRIK_ICONS, Abschnitt „Glyphen“). */
const ABLAUF_GLYPHEN: Record<string, ComponentType<IconProps>> = { dokument: GlyphDokument };

/** Bild eines Ablaufschritts: das Fach-Icon des Namens, sonst die Glyphe gleichen Namens. */
export function ablaufIconKomponente(name: string | null | undefined): ComponentType<IconProps> | undefined {
  if (!name) return undefined;
  return fachIconKomponente(name) ?? ABLAUF_GLYPHEN[name];
}

/** Das Nachschlagen geschieht hier, damit beim Rendern keine Komponente entsteht (react-hooks/static-components). */
function AblaufIcon({ name, ...props }: IconProps & { name: string }) {
  const komponente = ablaufIconKomponente(name);
  return komponente ? createElement(komponente, props) : null;
}

/** Platzhalter in Schritt-Texten, die aus den Einstellungen gefüllt werden (G9: Werte nie im Text). */
export const ABLAUF_PLATZHALTER = ['anzahlung', 'vorlauf'] as const;
export type AblaufWerte = Partial<Record<(typeof ABLAUF_PLATZHALTER)[number], string>>;

/** Setzt `{anzahlung}` und `{vorlauf}` ein; ein Satz mit fehlendem Wert entfällt, statt eine Lücke zu zeigen. */
export function ablaufText(text: string, werte: AblaufWerte = {}): string {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((satz) =>
      satz.replace(/\{([a-z]+)\}/g, (roh, name: string) => (name in werte && werte[name as keyof AblaufWerte] ? werte[name as keyof AblaufWerte]! : roh)),
    )
    .filter((satz) => !/\{[a-z]+\}/.test(satz))
    .join(' ');
}

/**
 * „So läuft Ihr Auftrag ab“ (G-10) aus den Rubrikdaten (`rubrik.ablauf`). Eine neue Rubrik bekommt ihren
 * Ablauf ohne Umbau (G-11).
 *
 * - `pillen` (Standard, Fusionslauf; Dokument 09, Abschnitt 2.5): Schrittpillen mit Zahlkreis, darunter die
 *   Erklärung je Schritt als einfache Liste ohne Ziffern. `mitText={false}` zeigt nur die Pillen.
 * - `liste`: Stückliste mit Haarlinien, Nummer, großem Icon und Zwischenüberschrift je Schritt; steht nur
 *   noch, bis die letzten Seiten auf die Pillen umgestellt sind.
 */
export function RubrikAblauf({
  rubrik,
  werte,
  className,
  variante = 'pillen',
  mitText = true,
}: {
  rubrik: Pick<Rubrik, 'ablauf' | 'id'>;
  werte?: AblaufWerte;
  className?: string;
  variante?: 'pillen' | 'liste';
  /** Nur `pillen`: Erklärung je Schritt unter den Pillen. */
  mitText?: boolean;
}) {
  if (!rubrik.ablauf.length) return null;
  if (variante === 'liste') {
    return (
      <ol className={className ? `border-t border-border ${className}` : 'border-t border-border'} data-ablauf={rubrik.id}>
        {rubrik.ablauf.map((schritt, index) => (
          <li key={`${index}-${schritt.titel}`} className="flex gap-5 border-b border-border py-6">
            <span aria-hidden className="w-6 shrink-0 pt-1 text-caption tabular-nums text-foreground-muted">
              {String(index + 1).padStart(2, '0')}
            </span>
            <AblaufIcon name={schritt.icon} size={40} aria-hidden className="shrink-0 text-accent" />
            <div className="min-w-0">
              <h3 className="text-title-sm font-semibold text-foreground">
                <span className="sr-only">Schritt {index + 1}: </span>
                {schritt.titel}
              </h3>
              <p className="mt-1 max-w-measure text-small text-foreground-muted">{ablaufText(schritt.text, werte)}</p>
            </div>
          </li>
        ))}
      </ol>
    );
  }
  return (
    <div className={className} data-ablauf={rubrik.id}>
      {/* Mit Erklärung trägt die Liste darunter den Ablauf für Screenreader; die Pillen wiederholen ihn nur sichtbar.
          Am Telefon entfallen sie dann: Dort brachen sie treppenartig um und doppelten die Titel der Liste. Die Liste
          trägt stattdessen den Zahlkreis, Titel und Erklärung stehen untereinander (A-177). Der Doppelpunkt nach dem Titel
          ist dort nur unsichtbar (sr-only), Screenreader lesen weiter „Titel: Erklärung“. */}
      <div aria-hidden={mitText ? true : undefined} className={mitText ? 'max-md:hidden' : undefined}>
        <SchrittPillen schritte={rubrik.ablauf.map((schritt) => schritt.titel)} />
      </div>
      {mitText && (
        <ul className="max-w-[797px] space-y-5 md:mt-6 md:space-y-3">
          {rubrik.ablauf.map((schritt, index) => (
            <li key={`${index}-${schritt.titel}`} className="flex gap-3 text-body text-foreground-muted md:block">
              <Zahlkreis n={index + 1} className="md:hidden" />
              <div className="min-w-0 max-md:pt-px">
                <span className="font-semibold text-foreground max-md:block">
                  <span className="sr-only">Schritt {index + 1}: </span>
                  {schritt.titel}
                  <span className="max-md:sr-only">:</span>{' '}
                </span>
                {ablaufText(schritt.text, werte)}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Ganzer Abschnitt „So läuft Ihr Auftrag ab“ für Rubrikseiten ohne eigenen Platz für den Ablauf (G-10):
 * Überschrift, Schrittpillen mit Erklärung, darunter die Aktion (Dokument 09, Abschnitt 2.5).
 */
export function RubrikAblaufAbschnitt({
  rubrik,
  titel,
  lead,
  werte,
  tone,
  aktion,
}: {
  rubrik: Pick<Rubrik, 'ablauf' | 'id'> | null | undefined;
  titel: string;
  /** @deprecated Sektionsköpfe tragen keine Nummer mehr (Dokument 07, Abschnitt 17); die Angabe ändert nichts. */
  nummer?: string;
  lead?: string;
  werte?: AblaufWerte;
  tone?: 'default' | 'muted';
  aktion?: ReactNode;
}) {
  if (!rubrik?.ablauf.length) return null;
  const id = `ablauf-${rubrik.id}-titel`;
  return (
    <Section tone={tone} labelledBy={id}>
      <SectionHeading id={id} title={titel} lead={lead} />
      <RubrikAblauf rubrik={rubrik} werte={werte} />
      {aktion && <div className="mt-8">{aktion}</div>}
    </Section>
  );
}

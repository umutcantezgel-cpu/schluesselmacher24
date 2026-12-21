import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';
import type { Rubrik, RubrikSchritt } from '@/lib/types';
import { Section, SectionHeading } from '@/components/layout/section';
import { ablaufText } from '@/components/rubrik/rubrik-ablauf';
import { Zahlkreis } from '@/components/ui/zahlkreis';

import { FraesBuehne } from './fraes-buehne';
import { nachweisSchritt } from './fraes-fortschritt';
import { zeichnungsArt } from './fraes-motive';
import { BuehnenRahmen, SchrittZeichnung } from './fraes-zeichnungen';

/*
 * Scroll-Szene „Vom Auftrag zum Schlüssel“ (nach der Stamm-Szene aus ceoswoods): Die Schritte des Ablaufs
 * aus den Rubrikdaten stehen als geordnete Liste, eine Fassung für Mensch und Bot (R1). Jeder Schritt hat
 * seine technische Zeichnung (Code, Auftrag mit Nachweis, Prüfung, Fräsen, Versand – je nach Schritt).
 * - Telefon, „ruhig“ und ohne JavaScript: je Schritt die Zeichnung über (ab 1024 px neben) dem Text;
 *   bewegt zeichnet sie sich beim Erscheinen, ruhig steht sie vollständig.
 * - Ab 1024 px bei Bewegung „an“: eine klebende Bühne links zeichnet das Motiv des Schritts, der gerade an
 *   der Leselinie steht, nach dem Scrollweg; die Zeichnungen in der Liste treten dafür zurück.
 * Die Umschaltung hängt nur an `html[data-bewegung]` (Startskript), steht also vor dem ersten Bild fest.
 * Ein Schritt ist auf der Bühnenfassung mindestens 40vh hoch: kurz und scanbar (DESIGN.md, Referenzen: kein
 * Erzählen über ganze Bildschirmhöhen), und doch sind drei Schritte (Anfrage) höher als die Bühne (4:3 in
 * fünf von zwölf Spalten, höchstens 365 px), sodass sie klebt und nicht über die Szene hinausragt.
 */

export interface FraesSzeneProps {
  schritte: readonly RubrikSchritt[];
  /** Berechtigungsnachweis in Worten (`nachweisInWorten`), steht beim Auftragsschritt (R13). */
  nachweis?: string;
  /** Kennung der Rubrik, aus deren Daten der Ablauf stammt (`data-ablauf`, wie `RubrikAblauf`). */
  ablauf?: string;
  className?: string;
}

export function FraesSzene({ schritte, nachweis, ablauf, className }: FraesSzeneProps) {
  if (!schritte.length) return null;
  const arten = schritte.map(zeichnungsArt);
  const beiNachweis = nachweisSchritt(arten);
  return (
    <div data-fraes-szene="" data-ablauf={ablauf} className={cn('lg:grid lg:grid-cols-12 lg:gap-x-10', className)}>
      <FraesBuehne className="hidden bewegt:lg:col-span-5 bewegt:lg:block">
        <BuehnenRahmen arten={arten} />
      </FraesBuehne>
      <ol className="flex flex-col gap-10 ruhig:lg:col-span-12 bewegt:lg:col-span-7 bewegt:lg:gap-0">
        {schritte.map((schritt, index) => (
          <li
            key={`${index}-${schritt.titel}`}
            data-fraes-schritt=""
            className="flex flex-col gap-5 ruhig:lg:grid ruhig:lg:grid-cols-12 ruhig:lg:items-center ruhig:lg:gap-10 bewegt:lg:min-h-[40vh] bewegt:lg:justify-center"
          >
            <SchrittZeichnung art={arten[index]} className="ruhig:lg:col-span-5 bewegt:lg:hidden" />
            <div className="flex gap-3 text-body text-foreground-muted ruhig:lg:col-span-7">
              <Zahlkreis n={index + 1} />
              <div className="min-w-0 max-w-measure pt-px">
                <h3 className="text-title font-semibold text-foreground">{schritt.titel}</h3>
                <p className="mt-1">{ablaufText(schritt.text)}</p>
                {nachweis && index === beiNachweis && (
                  <p className="mt-3 text-small">
                    <span className="font-semibold text-foreground">Nachweis der Berechtigung:</span> {nachweis}
                  </p>
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Ganzer Abschnitt wie `RubrikAblaufAbschnitt`, mit der Szene als Darstellung des Ablaufs. */
export function FraesAblaufAbschnitt({
  rubrik,
  titel,
  lead,
  nachweis,
  tone = 'muted',
  aktion,
}: {
  rubrik: Pick<Rubrik, 'ablauf' | 'id'> | null | undefined;
  titel: string;
  lead?: string;
  nachweis?: string;
  tone?: 'default' | 'muted';
  aktion?: ReactNode;
}) {
  if (!rubrik?.ablauf.length) return null;
  const id = `ablauf-${rubrik.id}-titel`;
  return (
    <Section tone={tone} labelledBy={id}>
      <SectionHeading id={id} title={titel} lead={lead} />
      <FraesSzene schritte={rubrik.ablauf} nachweis={nachweis} ablauf={rubrik.id} />
      {aktion && <div className="mt-8">{aktion}</div>}
    </Section>
  );
}

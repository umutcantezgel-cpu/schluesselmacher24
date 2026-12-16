import Link from 'next/link';
import type { ReactNode } from 'react';

import type { RechtsAbschnitt } from '@/lib/rechtliches/texte';
import type { Verarbeitung } from '@/lib/rechtliches/verarbeitungen';

/*
 * Wortgleiche Auszüge aus Rechtstexten für den Kundenservice (D-04), aufklappbar und mit Verweis auf die
 * Quelle. Die Überschriften stehen eine Ebene unter der Seitengliederung (h3, darunter h4); die Kennungen
 * bekommen eine Vorsilbe, damit sie neben anderen Auszügen auf derselben Seite eindeutig bleiben.
 */

interface AuszugsRahmenProps {
  /** Wovon der Auszug handelt, etwa „Zahlung und Anzahlung“. */
  titel: string;
  /** Name des Rechtstexts im Satz „Auszug aus …“, etwa „den Allgemeinen Geschäftsbedingungen“. */
  aus: string;
  /** Seite mit dem vollständigen Text, gern mit Sprungmarke. */
  quelle: { href: string; label: string };
  children: ReactNode;
}

function AuszugsRahmen({ titel, aus, quelle, children }: AuszugsRahmenProps) {
  return (
    <details className="group mt-6 border-y border-border">
      <summary className="flex min-h-12 cursor-pointer items-center gap-3 py-3 font-semibold text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden">
        <span aria-hidden="true" className="inline-block w-4 text-center text-accent transition-transform group-open:rotate-90">
          ›
        </span>
        Wortlaut: {titel}
      </summary>
      <div className="pb-6">
        <p>
          Auszug aus {aus}. Maßgeblich ist der vollständige Text auf der Seite{' '}
          <Link href={quelle.href}>{quelle.label}</Link>.
        </p>
        {children}
      </div>
    </details>
  );
}

export interface RechtsAuszugProps extends Omit<AuszugsRahmenProps, 'children'> {
  abschnitte: readonly RechtsAbschnitt[];
  /** Vorsilbe der Kennungen, auf der Seite eindeutig. */
  kennung: string;
}

/** Abschnitte aus AGB oder Widerrufsbelehrung, wortgleich. */
export function RechtsAuszug({ abschnitte, kennung, ...rahmen }: RechtsAuszugProps) {
  return (
    <AuszugsRahmen {...rahmen}>
      {abschnitte.map((abschnitt) => {
        const Kopf = abschnitt.ebene === 2 ? 'h3' : 'h4';
        const kopfId = `${kennung}-${abschnitt.id}`;
        return (
          <section key={abschnitt.id} aria-labelledby={kopfId}>
            <Kopf id={kopfId} className={Kopf === 'h4' ? 'mt-6 mb-2 font-semibold text-foreground' : undefined}>
              {abschnitt.ueberschrift}
            </Kopf>
            {abschnitt.absaetze.map((absatz, index) =>
              typeof absatz === 'string' ? (
                <p key={index}>{absatz}</p>
              ) : (
                <ul key={index}>
                  {absatz.liste.map((punkt) => (
                    <li key={punkt}>{punkt}</li>
                  ))}
                </ul>
              ),
            )}
          </section>
        );
      })}
    </AuszugsRahmen>
  );
}

export interface VerarbeitungsAuszugProps extends Omit<AuszugsRahmenProps, 'children'> {
  eintraege: readonly Verarbeitung[];
  kennung: string;
}

/** Einträge der Datenschutzerklärung (Zweck, Daten, Rechtsgrundlage, Empfänger, Speicherdauer), wortgleich. */
export function VerarbeitungsAuszug({ eintraege, kennung, ...rahmen }: VerarbeitungsAuszugProps) {
  return (
    <AuszugsRahmen {...rahmen}>
      {eintraege.map((eintrag) => {
        const kopfId = `${kennung}-${eintrag.id}`;
        return (
          <section key={eintrag.id} aria-labelledby={kopfId}>
            <h3 id={kopfId}>{eintrag.titel}</h3>
            <dl className="space-y-3">
              <div>
                <dt className="font-semibold text-foreground">Zweck</dt>
                <dd>{eintrag.zweck}</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Daten</dt>
                <dd>{eintrag.daten.join('; ')}</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Rechtsgrundlage</dt>
                <dd>{eintrag.rechtsgrundlage}</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Empfänger</dt>
                <dd>{eintrag.empfaenger}</dd>
              </div>
              {eintrag.drittland && (
                <div>
                  <dt className="font-semibold text-foreground">Drittland</dt>
                  <dd>{eintrag.drittland}</dd>
                </div>
              )}
              <div>
                <dt className="font-semibold text-foreground">Speicherdauer</dt>
                <dd>{eintrag.speicherdauer}</dd>
              </div>
            </dl>
          </section>
        );
      })}
    </AuszugsRahmen>
  );
}

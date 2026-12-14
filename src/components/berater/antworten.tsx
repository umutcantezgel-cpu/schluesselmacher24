import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { istInterneAdresse, type Karte } from '@/lib/berater/karten';

/* ==========================================================================
   Berater: die Antworten im Gespräch (A-125, A-167, A-179). Je Frage die feste Antwort auf Smalltalk, die
   KI-Antwort mit Kennzeichnung und, ohne KI-Antwort, die Karten aus dem Wissen; nach einer KI-Antwort nur die
   Seiten zum Weiterlesen.
   ========================================================================== */

export interface Wechsel {
  id: number;
  frage: string;
  karten: Karte[];
  ki?: {
    status: 'laeuft' | 'fertig' | 'leer' | 'fehler';
    /** Geprüfter Text; während des Schreibens die fertigen Sätze. */
    text: string;
    quellen: Karte[];
    /** Auf „Antwort abbrechen“ beendet; der Text bis dahin ist geprüft wie jede Antwort. */
    abgebrochen?: boolean;
  };
  /** Gestellt, während die KI noch eine frühere Frage beantwortete: nur Karten, keine zweite KI-Antwort. */
  ohneKi?: boolean;
  /** Feste Antwort auf Smalltalk (A-179), ohne Modell und ohne Karten. */
  antwort?: string;
}

/** Antwort in Absätzen, wie Humanizer und Prüfung sie liefern (Leerzeile zwischen Absätzen). */
function Absaetze({ text }: { text: string }) {
  return text.split('\n\n').map((absatz, i) => <p key={i}>{absatz}</p>);
}

/**
 * Nach einer KI-Antwort nur die Seiten zum Weiterlesen (A-179): Die Antwort erzählt, die Links führen tiefer.
 * Je Seite ein Link; Karten ohne eigene Seite fallen weg.
 */
function MehrDazu({ karten }: { karten: readonly Karte[] }) {
  const seiten = karten.filter((k, i) => istInterneAdresse(k.link) && karten.findIndex((x) => x.link === k.link) === i);
  if (seiten.length === 0) return null;
  return (
    <nav aria-label="Mehr dazu auf unseren Seiten" className="grid gap-1">
      <h3 className="text-small font-semibold uppercase tracking-wide text-foreground-muted">Mehr dazu</h3>
      <ul className="grid gap-x-6 sm:flex sm:flex-wrap">
        {seiten.map((k) => (
          <li key={k.id}>
            <Link href={k.link} prefetch={false} className="inline-flex min-h-touch items-center text-small font-semibold text-accent hover:underline">
              {k.titel}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Antworten({ verlauf, startet, onAbbrechen }: { verlauf: readonly Wechsel[]; startet: boolean; onAbbrechen: () => void }) {
  return (
    <ol className="grid gap-8" aria-live="polite">
      {verlauf.map((w) => (
        <li key={w.id} className="grid gap-4">
          <p className="justify-self-end rounded-karte bg-muted px-4 py-3 text-body text-foreground">
            <span className="sr-only">Ihre Frage: </span>
            {w.frage}
          </p>

          {w.ohneKi && (
            <p className="text-small text-foreground-muted">
              Die KI beantwortet gerade noch die vorige Frage. Zu dieser Frage sehen Sie deshalb nur die Angaben aus unserem Wissen.
            </p>
          )}

          {w.antwort && (
            <section aria-label="Antwort des Beraters" className="rounded-karte border border-border bg-surface p-4 sm:p-6">
              <p className="text-body leading-relaxed text-foreground">{w.antwort}</p>
            </section>
          )}

          {w.ki && (
            <section aria-label="KI-Antwort" className="rounded-karte border border-border bg-surface p-4 sm:p-6">
              <h3 className="text-small font-semibold uppercase tracking-wide text-foreground-muted">KI-Antwort, auf Ihrem Gerät berechnet</h3>
              {w.ki.status === 'laeuft' && (
                <div className="mt-2 grid justify-items-start gap-3">
                  {/* Wächst Satz für Satz; Screenreader hören die fertige Antwort einmal, nicht jeden Zwischenstand. */}
                  {w.ki.text && (
                    <div aria-hidden="true" className="grid gap-3 text-body leading-relaxed text-foreground">
                      <Absaetze text={w.ki.text} />
                    </div>
                  )}
                  {/* Ohne eigenes role="status": Die Liste ist schon eine Live-Region (doppelte Ansage). */}
                  <p className="text-small text-foreground-muted">
                    {w.ki.text
                      ? 'Die Antwort wird weiter geschrieben …'
                      : startet
                        ? 'Die KI wird gestartet …'
                        : 'Die Antwort wird geschrieben …'}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onAbbrechen}
                  >
                    Antwort abbrechen
                  </Button>
                </div>
              )}
              {w.ki.status === 'fertig' && (
                <div className="mt-2 grid gap-3 text-body leading-relaxed text-foreground">
                  <Absaetze text={w.ki.text} />
                </div>
              )}
              {w.ki.status === 'leer' && !w.ki.abgebrochen && (
                <p className="mt-2 text-body text-foreground">
                  Dazu kann ich Ihnen gerade nichts Verlässliches sagen. Unser Team beantwortet Ihre Frage gern direkt über die{' '}
                  <Link href="/service-und-termin/kontakt" className="font-semibold text-accent hover:underline">
                    Kontaktseite
                  </Link>
                  .
                </p>
              )}
              {w.ki.status === 'fehler' && !w.ki.abgebrochen && (
                <p className="mt-2 text-body text-foreground">Die KI-Antwort ist fehlgeschlagen. Die Angaben unten gelten weiter.</p>
              )}
              {w.ki.abgebrochen && w.ki.status !== 'laeuft' && (
                <p className="mt-3 text-small text-foreground-muted">
                  {w.ki.text
                    ? 'Sie haben die Antwort abgebrochen. Angezeigt ist der geprüfte Teil bis dahin.'
                    : 'Sie haben die Antwort abgebrochen. Die Angaben unten gelten weiter.'}
                </p>
              )}
              {w.ki.status === 'fertig' && (
                <p className="mt-3 text-small text-foreground-muted">
                  KI-Antworten können Fehler enthalten. Verbindlich sind die Angaben auf den Produktseiten und unsere Antwort auf Ihre Anfrage.
                </p>
              )}
            </section>
          )}

          {!w.antwort && (w.ki && w.ki.status !== 'leer' && w.ki.status !== 'fehler' ? (
            <MehrDazu karten={w.karten} />
          ) : (
            <section aria-label="Aus unserem Wissen" className="grid gap-3">
              {w.karten.length > 0 && (
                <h3 className="text-small font-semibold uppercase tracking-wide text-foreground-muted">Aus unserem Wissen</h3>
              )}
              {w.karten.length === 0 && (
                <p className="text-body text-foreground">
                  Dazu habe ich auf unseren Seiten nichts Passendes gefunden. Fragen Sie gern mit anderen Worten, oder schreiben Sie uns
                  über die{' '}
                  <Link href="/service-und-termin/kontakt" className="font-semibold text-accent hover:underline">
                    Kontaktseite
                  </Link>
                  .
                </p>
              )}
              {w.karten.map((k) => (
                <article key={k.id} className="rounded-karte border border-border bg-surface p-4">
                  <h4 className="text-body font-semibold text-foreground">{k.titel}</h4>
                  <p className="mt-1 whitespace-pre-line text-small leading-relaxed text-foreground-muted">{k.text}</p>
                  {istInterneAdresse(k.link) && (
                    <Link href={k.link} prefetch={false} className="mt-2 inline-flex min-h-touch items-center text-small font-semibold text-accent hover:underline">
                      Zur Seite
                    </Link>
                  )}
                </article>
              ))}
            </section>
          ))}
        </li>
      ))}
    </ol>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';

import { SCHLUESSEL_PROFIL } from '@/components/pixel/figuren';
import { PixelFigur } from '@/components/pixel/pixel-figur';
import { PortalRahmen } from '@/components/portal/rahmen';
import { getSettings } from '@/lib/data';
import { lexikon, lexikonAnker, lexikonBereichLabel, lexikonNachBuchstaben } from '@/lib/portal/lexikon';
import { portalBereich } from '@/lib/portal/seiten';
import { motivZuAnker } from '@/bilder/motive';
import { Motivbild } from '@/components/ui/motivbild';
import { cn } from '@/lib/cn';

const BEREICH = portalBereich('lexikon');

export const metadata: Metadata = {
  title: 'Lexikon der Schließtechnik',
  description: BEREICH.beschreibung,
  alternates: { canonical: '/informationsportal/lexikon' },
};

/*
 * Lexikon (M1-T03): alle Begriffe auf einer Seite, nach Anfangsbuchstaben gruppiert, mit Sprungmarken. Jeder Begriff
 * ist eine Überschrift mit Anker; „Mehr dazu“ führt zur Seite, die ihn vertieft. Kein Glossar-Markup (R8).
 */
export default async function LexikonPage() {
  const settings = await getSettings();
  const eintraege = lexikon();
  const gruppen = lexikonNachBuchstaben(eintraege);
  const begriffe = new Map(eintraege.map((eintrag) => [eintrag.id, eintrag.begriff]));

  return (
    <PortalRahmen
      id={BEREICH.id}
      settings={settings}
      breit
      lead="Fachbegriffe rund um Schlüssel, Zylinder, Schlösser, Fluchttüren und Zutrittstechnik, kurz und verständlich erklärt. Jeder Begriff verweist auf die Seite, die ihn vertieft."
      kopf={
        <dl className="grid max-w-md grid-cols-2 border-y border-border">
          <div className="py-4">
            <dt className="text-caption font-semibold text-foreground-muted">Begriffe</dt>
            <dd className="mt-1 text-title font-bold tabular-nums text-foreground">{eintraege.length}</dd>
          </div>
          <div className="border-l border-border py-4 pl-3 sm:pl-4">
            <dt className="text-caption font-semibold text-foreground-muted">Buchstaben</dt>
            <dd className="mt-1 text-title font-bold tabular-nums text-foreground">{gruppen.length}</dd>
          </div>
        </dl>
      }
    >
      <nav aria-labelledby="lexikon-abc" className="border-y border-border py-4">
        <h2 id="lexikon-abc" className="sr-only">
          Sprung zum Anfangsbuchstaben
        </h2>
        <ul className="flex flex-wrap gap-1">
          {gruppen.map((gruppe) => (
            <li key={gruppe.buchstabe}>
              <a
                href={`#buchstabe-${gruppe.buchstabe}`}
                className="flex min-h-touch min-w-touch items-center justify-center rounded-feld font-semibold text-foreground underline-offset-[3px] hover:bg-surface hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
              >
                {gruppe.buchstabe}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <p className="mt-6 flex items-center gap-3 text-small text-foreground-muted">
        <PixelFigur figur={SCHLUESSEL_PROFIL} zelle={1} />
        <span>
          Schlüsselarten auf einen Blick erkennen:{' '}
          <Link href="/informationsportal/schluesselarten-erkennen" className="font-semibold text-accent underline underline-offset-[3px]">
            das Spiel am Schlüsselbrett
          </Link>
        </span>
      </p>

      {gruppen.map((gruppe) => (
        <section key={gruppe.buchstabe} aria-labelledby={`buchstabe-${gruppe.buchstabe}`} className="mt-12">
          <h2 id={`buchstabe-${gruppe.buchstabe}`} className="scroll-mt-28 border-b border-border pb-2 text-headline font-bold text-foreground">
            {gruppe.buchstabe}
          </h2>
          <div className="divide-y divide-border">
            {gruppe.eintraege.map((eintrag) => {
              // Motivbild des Begriffs (A-186): ab md rechts neben dem Text, am Telefon darunter.
              const motiv = motivZuAnker('/informationsportal/lexikon', eintrag.id);
              return (
                <article
                  key={eintrag.id}
                  aria-labelledby={lexikonAnker(eintrag.id)}
                  className={cn('py-6', motiv && 'md:grid md:grid-cols-[minmax(0,1fr)_14rem] md:items-start md:gap-x-10')}
                >
                  <div className="min-w-0">
                    <h3 id={lexikonAnker(eintrag.id)} className="scroll-mt-28 text-title-sm font-bold text-foreground">
                      {eintrag.begriff}
                    </h3>
                    <p className="mt-1 text-caption text-foreground-muted">
                      {lexikonBereichLabel(eintrag.bereich)}
                      {eintrag.auch && eintrag.auch.length > 0 && <> · auch: {eintrag.auch.join(', ')}</>}
                    </p>
                    <div className="prose-sm24 mt-3 max-w-measure">
                      {eintrag.text.map((absatz) => (
                        <p key={absatz}>{absatz}</p>
                      ))}
                      {(eintrag.mehr || eintrag.siehe.length > 0) && (
                        <p className="text-small">
                          {eintrag.mehr && (
                            <>
                              Mehr dazu: <Link href={eintrag.mehr.href}>{eintrag.mehr.label}</Link>
                              {eintrag.siehe.length > 0 && '. '}
                            </>
                          )}
                          {eintrag.siehe.length > 0 && (
                            <>
                              Siehe auch:{' '}
                              {eintrag.siehe.map((id, index) => (
                                <span key={id}>
                                  {index > 0 && ', '}
                                  <a href={`#${lexikonAnker(id)}`}>{begriffe.get(id) ?? id}</a>
                                </span>
                              ))}
                            </>
                          )}
                        </p>
                      )}
                    </div>
                  </div>
                  {motiv && <Motivbild motiv={motiv} groesse="seitlich" className="mt-5 md:mt-1" />}
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </PortalRahmen>
  );
}

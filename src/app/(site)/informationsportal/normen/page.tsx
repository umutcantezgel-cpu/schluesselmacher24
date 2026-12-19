import type { Metadata } from 'next';
import Link from 'next/link';

import { PortalRahmen } from '@/components/portal/rahmen';
import { getSettings } from '@/lib/data';
import { normAnker, normTitel, normen, normenNachThema } from '@/lib/portal/normen';
import { portalBereich } from '@/lib/portal/seiten';
import { motivZuAnker } from '@/bilder/motive';
import { Motivbild } from '@/components/ui/motivbild';
import { cn } from '@/lib/cn';

const BEREICH = portalBereich('normen');

export const metadata: Metadata = {
  title: BEREICH.titel,
  description: BEREICH.beschreibung,
  alternates: { canonical: '/informationsportal/normen' },
};

/*
 * Normen und Regeln (M1-T03): je Thema eine Liste; je Eintrag Kennung, amtlicher Titel, Gegenstand, Bedeutung für
 * Kundinnen und Kunden, unsere passenden Seiten und die Quelle beim Herausgeber (externer Link). Normtexte selbst
 * zitieren wir nicht (Urheberrecht der Normen, R11).
 */
export default async function NormenPage() {
  const settings = await getSettings();
  const eintraege = normen();
  const themen = normenNachThema(eintraege);

  return (
    <PortalRahmen
      id={BEREICH.id}
      settings={settings}
      breit
      lead="Welche Normen und Regeln für Schließzylinder, Schlösser, Fluchttüren, Beschläge und Einbruchschutz gelten, was sie festlegen und was sie für Sie im Alltag bedeuten."
      kopf={
        <dl className="grid max-w-md grid-cols-2 border-y border-border">
          <div className="py-4">
            <dt className="text-caption font-semibold text-foreground-muted">Normen und Regeln</dt>
            <dd className="mt-1 text-title font-bold tabular-nums text-foreground">{eintraege.length}</dd>
          </div>
          <div className="border-l border-border py-4 pl-3 sm:pl-4">
            <dt className="text-caption font-semibold text-foreground-muted">Themen</dt>
            <dd className="mt-1 text-title font-bold tabular-nums text-foreground">{themen.length}</dd>
          </div>
        </dl>
      }
    >
      <div className="prose-sm24 max-w-measure">
        <p>
          Normen beschreiben, welche Anforderungen ein Produkt erfüllen muss und wie es geprüft wird. Sie sind kein
          Gesetz. Verbindlich werden sie, wenn ein Gesetz, eine Verordnung, eine Zulassung oder ein Vertrag auf sie
          verweist, etwa bei Türen in Rettungswegen. Die Technischen Regeln für Arbeitsstätten (ASR) konkretisieren
          die Arbeitsstättenverordnung.
        </p>
        <p>
          Die Normtexte selbst geben wir nicht wieder. Jeder Eintrag nennt die Quelle, bei der Sie den vollständigen
          Text beziehen oder einsehen können.
        </p>
      </div>

      <nav aria-labelledby="normen-themen" className="mt-8 border-y border-border py-4">
        <h2 id="normen-themen" className="text-caption font-semibold text-foreground-muted">
          Themen auf dieser Seite
        </h2>
        <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
          {themen.map((thema) => (
            <li key={thema.id}>
              <a
                href={`#thema-${thema.id}`}
                className="inline-flex min-h-touch items-center font-semibold text-foreground underline underline-offset-[3px] hover:text-accent"
              >
                {thema.label} ({thema.eintraege.length})
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {themen.map((thema) => (
        <section key={thema.id} aria-labelledby={`thema-${thema.id}`} className="mt-12">
          <h2 id={`thema-${thema.id}`} className="scroll-mt-28 text-title font-bold text-foreground">
            {thema.label}
          </h2>
          <div className="mt-4 divide-y divide-border border-y border-border">
            {thema.eintraege.map((eintrag) => {
              // Motivbild der Norm (A-186): ab md rechts neben dem Text, am Telefon darunter.
              const motiv = motivZuAnker('/informationsportal/normen', eintrag.id);
              return (
                <article
                  key={eintrag.id}
                  aria-labelledby={normAnker(eintrag.id)}
                  className={cn('py-6', motiv && 'md:grid md:grid-cols-[minmax(0,1fr)_14rem] md:items-start md:gap-x-10')}
                >
                  <div className="min-w-0">
                    <h3 id={normAnker(eintrag.id)} className="scroll-mt-28 text-title-sm font-bold text-foreground">
                      {eintrag.kennung}
                    </h3>
                    <p className="mt-1 max-w-measure text-small text-foreground-muted">{normTitel(eintrag)}</p>
                    <dl className="mt-4 grid max-w-measure gap-4">
                      <div>
                        <dt className="text-caption font-semibold text-foreground-muted">Was sie regelt</dt>
                        <dd className="mt-1 text-body text-foreground">{eintrag.gegenstand}</dd>
                      </div>
                      <div>
                        <dt className="text-caption font-semibold text-foreground-muted">Was das für Sie bedeutet</dt>
                        <dd className="mt-1 text-body text-foreground">{eintrag.fuerSie}</dd>
                      </div>
                      {eintrag.beiUns.length > 0 && (
                        <div>
                          <dt className="text-caption font-semibold text-foreground-muted">Bei uns</dt>
                          <dd className="mt-1 text-body">
                            {eintrag.beiUns.map((link, index) => (
                              <span key={link.href}>
                                {index > 0 && ', '}
                                <Link href={link.href} className="font-semibold text-foreground underline underline-offset-[3px] hover:text-accent">
                                  {link.label}
                                </Link>
                              </span>
                            ))}
                          </dd>
                        </div>
                      )}
                      <div>
                        <dt className="text-caption font-semibold text-foreground-muted">Quelle</dt>
                        <dd className="mt-1 text-body text-foreground">
                          {eintrag.quelle.herausgeber}:{' '}
                          <a
                            href={eintrag.quelle.href}
                            rel="noopener noreferrer external"
                            className="font-semibold underline underline-offset-[3px] hover:text-accent"
                          >
                            {eintrag.quelle.linkText}
                          </a>
                        </dd>
                      </div>
                    </dl>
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

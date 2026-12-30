import type { Metadata } from 'next';

import { AbschlussBand } from '@/components/leistung/abschluss-band';
import { PageHeader } from '@/components/layout/page-header';
import { AutoFilm } from '@/components/schau/auto-film';
import { FraesWerkbank } from '@/components/schau/fraes-werkbank';
import { SchlossFilm } from '@/components/schau/schloss-film';
import { Schluesselbrett } from '@/components/schau/schluesselbrett';
import { SchrankFilm } from '@/components/schau/schrank-film';
import { TuerenWahl } from '@/components/schau/tueren-wahl';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import { ButtonLink } from '@/components/ui/button';
import { PfeilLink } from '@/components/ui/pfeil-link';
import { getSettings } from '@/lib/data';
import { PORTAL_PFAD, portalBereich } from '@/lib/portal/seiten';
import { AUFGABEN } from '@/lib/start/aufgaben';

const BEREICH = portalBereich('technik-zum-anfassen');

export const metadata: Metadata = {
  title: BEREICH.titel,
  description: BEREICH.beschreibung,
  alternates: { canonical: '/informationsportal/technik-zum-anfassen' },
  robots: { index: false, follow: true },
};

/** Sprungziele in der Reihenfolge der Seite: Wer nur eines sehen will, blättert nicht durch alle. */
const MODELLE = [
  { id: 'schluesselbrett', name: 'Schlüsselbrett' },
  { id: 'schloss', name: 'Schloss von innen' },
  { id: 'autoschluessel', name: 'Autoschlüssel' },
  { id: 'tueren', name: 'Türen' },
  { id: 'fraese', name: 'Fräse' },
] as const;

/*
 * Technik zum Anfassen (A-203): die Bühnen aus der eigenen 3D-Werkstatt, die bis A-202 auf der Startseite standen und
 * sie zu lang machten. Vorübergehender Platz, deshalb „noindex“ und nicht in der Sitemap; verlinkt im Informationsportal.
 */
export default async function TechnikZumAnfassenPage() {
  const settings = await getSettings();
  const crumbs = [
    { href: PORTAL_PFAD, label: 'Informationsportal' },
    { href: BEREICH.href, label: BEREICH.titel },
  ];

  return (
    <>
      <SeitenDaten pfad={BEREICH.href} name={BEREICH.titel} beschreibung={BEREICH.beschreibung} crumbs={crumbs} />
      <PageHeader
        eyebrow="Informationsportal"
        title={BEREICH.titel}
        lead="Schauen Sie in ein Schloss hinein, zerlegen Sie einen Autoschlüssel, öffnen Sie Türen und fräsen Sie einen Rohling. Alle Modelle sind am Rechner gebaut."
        crumbs={crumbs}
        art="arbeit"
        actions={<SchrankFilm />}
      >
        <nav aria-label="Modelle auf dieser Seite">
          <ul className="flex flex-wrap gap-2">
            {MODELLE.map((modell) => (
              <li key={modell.id}>
                <a
                  href={`#${modell.id}`}
                  className="inline-flex min-h-touch items-center rounded-knopf border border-border-strong px-4 text-small font-semibold text-foreground transition-colors duration-quick zeiger:hover:border-accent zeiger:hover:text-accent"
                >
                  {modell.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHeader>

      <div id="schluesselbrett">
        <Schluesselbrett titel="Sechs Haken, sechs Wege." text="Tippen Sie auf das, was Sie brauchen." aufgaben={AUFGABEN} />
      </div>

      <div id="schloss">
        <SchlossFilm
          aktionen={
            <>
              <ButtonLink href="/schluessel-nach-code" size="lg" pfeil>
                Schlüssel nach Code
              </ButtonLink>
              <PfeilLink href="/gleichschliessende-zylinder" variante="sektion">
                Zylinder nach Maß
              </PfeilLink>
            </>
          }
        />
      </div>

      <section id="autoschluessel" aria-labelledby="aufbau-titel" className="bg-surface pb-section-unten">
        <AutoFilm
          titelId="aufbau-titel"
          titel="Was in Ihrem Autoschlüssel steckt"
          lead="Ein Autoschlüssel hat zwei Teile, den Bart aus Metall und die Elektronik."
        />
        <div className="shell flex justify-center">
          <ButtonLink href="/autoschluessel" size="lg" pfeil className="w-full sm:w-auto">
            Alles zu Autoschlüsseln
          </ButtonLink>
        </div>
      </section>

      <section id="tueren" aria-labelledby="tueren-titel" className="flaeche-dunkel section">
        <div className="shell">
          <div className="sm24-mitte">
            <h2 id="tueren-titel" className="sm24-plakat">
              Ein Schlüssel. Die richtigen Türen.
            </h2>
            <p>In einer Schließanlage legen Sie fest, welcher Schlüssel welche Tür öffnet. Probieren Sie es aus.</p>
          </div>
          <TuerenWahl />
          <div className="mt-[2.618rem] flex justify-center">
            <ButtonLink href="/schliessanlagen" size="lg" pfeil className="w-full sm:w-auto">
              Alles zu Schließanlagen
            </ButtonLink>
          </div>
        </div>
      </section>

      <section id="fraese" aria-labelledby="fraese-titel">
        <FraesWerkbank
          titelId="fraese-titel"
          titel="Fräsen Sie selbst."
          text="Ein Rohling hat schon Kopf und Profil, aber noch keine Einschnitte. Die Tiefe jedes Einschnitts entscheidet, ob der Schlüssel passt."
          aktionen={
            <ButtonLink href="/schluessel-nach-vorlage" size="lg" pfeil className="w-full sm:w-auto">
              Schlüssel nach Vorlage
            </ButtonLink>
          }
        />
      </section>

      <AbschlussBand
        settings={settings}
        anfrage={{ href: '/service-und-termin/kontakt', label: 'Kontakt aufnehmen' }}
        titel="Fachfrage offen geblieben?"
        lead="Schreiben Sie uns über das Kontaktformular oder rufen Sie an."
      />
    </>
  );
}

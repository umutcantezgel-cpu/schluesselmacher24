import type { Metadata } from 'next';
import Link from 'next/link';

import { BRANCHEN_CRUMB } from '@/components/branchen/branche-seite';
import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading } from '@/components/layout/section';
import { Grossprojekte } from '@/components/schliessanlagen/grossprojekte';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { WerkstattRaetsel } from '@/components/werkstatt/werkstatt-raetsel';
import { BRANCHEN_PFAD, RECHTS_HINWEIS, branchen } from '@/lib/branchen';

const BESCHREIBUNG =
  'Schließtechnik nach Branche: was Vorschriften für Türen in Wohnhäusern, Schulen, Kitas, Hotels, Pflege, Kliniken, '
  + 'Handel, Praxen und Büros verlangen, mit Prüfliste.';

export const metadata: Metadata = {
  title: 'Schließtechnik nach Branche',
  description: BESCHREIBUNG,
  alternates: { canonical: BRANCHEN_PFAD },
};

const WEG = { schliessanlage: 'Schließanlage', zutritt: 'Elektronischer Zutritt' } as const;

/*
 * Übersicht der Branchen (M4, Z-06): eine Zeile je Branche mit Kurztext und dem Weg der Anfrage, keine Kacheln mit
 * Symbol (Meide-Liste). Reihenfolge wie in `content/branchen.json`. Strukturdaten nur Seite und Brotkrume (R8).
 */
export default function BranchenUebersicht() {
  const alle = branchen();
  return (
    <>
      <SeitenDaten pfad={BRANCHEN_PFAD} name="Schließtechnik nach Branche" beschreibung={BESCHREIBUNG} crumbs={[BRANCHEN_CRUMB]} />
      <PageHeader
        raetsel={<WerkstattRaetsel id="branchen" />}
        art="arbeit"
        eyebrow="Branchen"
        title="Schließtechnik nach Branche"
        lead="Jede Branche hat eigene Türen, eigene Zuständigkeiten und eigene Vorschriften. Hier steht je Branche, was gilt, was oft passt und welche Unterlagen die Planung schneller machen, mit Prüfliste zum Ausdrucken."
        crumbs={[BRANCHEN_CRUMB]}
      />

      <Section labelledBy="branchen-titel">
        <SectionHeading id="branchen-titel" title="Wählen Sie Ihre Branche" />
        <ul className="mt-8 border-t border-border">
          {alle.map((branche) => (
            <li key={branche.slug} className="border-b border-border">
              <Link
                href={`/branchen/${branche.slug}`}
                className="group grid min-h-touch-lg items-center gap-2 py-5 md:grid-cols-12 md:gap-gutter"
              >
                <span className="text-title-sm font-semibold text-foreground group-hover:text-accent md:col-span-3">{branche.name}</span>
                <span className="text-small leading-relaxed text-foreground-muted md:col-span-6">{branche.karte}</span>
                <span className="flex items-center justify-between gap-4 text-caption font-semibold text-foreground-muted md:col-span-3">
                  {WEG[branche.anfrage.weg]}
                  <GlyphPfeilRechts
                    size={18}
                    className="shrink-0 transition-transform duration-quick zeiger:group-hover:translate-x-1"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-measure text-small leading-relaxed text-foreground-muted">{RECHTS_HINWEIS}</p>
        <Grossprojekte className="mt-10" />
      </Section>
    </>
  );
}

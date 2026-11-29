import type { Metadata } from 'next';
import Link from 'next/link';

import { getAbusMagtec, getBildstellen, getBksPz88, getCodeLines, getCollection, getSettings } from '@/lib/data';
import { fotosFuer } from '@/components/ui/bildstelle';
import { PageHeader } from '@/components/layout/page-header';
import { werkstattAngaben } from '@/components/vertrauen/werkstatt-zeile';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { WarenkorbAnsicht } from './warenkorb-ansicht';

export const metadata: Metadata = {
  title: 'Warenkorb',
  description:
    'Ihre Positionen im Überblick: Stückzahl ändern, Versandart wählen und zur Kasse gehen. '
    + 'Gilt für Schlüssel nach Code und für gleichschließende Zylinder.',
  // Der Warenkorb ist persönlich und gehört nicht in den Suchindex.
  robots: { index: false, follow: false },
};

const WEITERE_SEITEN = [
  { href: '/schluessel-nach-code', label: 'Schlüssel nach Code bestellen' },
  { href: '/gleichschliessende-zylinder/konfigurator', label: 'Gleichschließende Zylinder zusammenstellen' },
  { href: '/rechtliches/versand-und-zahlung', label: 'Zahlung und Versand' },
  { href: '/rechtliches/widerruf', label: 'Widerruf und Rückgabe' },
  { href: '/service-und-termin/kontakt', label: 'Kontakt' },
];

export default async function WarenkorbPage() {
  // Die Positionen liegen im Browser; hier kommen nur die Stammdaten dazu,
  // damit im Warenkorb dieselben Preise wie beim Absenden gelten.
  const [settings, codeLines, standardArticles, catalog, pz88, magtec, bildstellen] = await Promise.all([
    getSettings(),
    getCodeLines(false),
    getCollection('standardArticles'),
    getCollection('cylinderCatalog'),
    getBksPz88(),
    getAbusMagtec(),
    getBildstellen(),
  ]);
  // Nur die Fotos der Positionen ohne eigenes Produktbild (FA-INHALT-04), nicht alle Bildstellen.
  const fotos = fotosFuer(bildstellen, ['warenkorb-gleichschliessend', 'bks-pz-88-produkt', 'abus-magtec-produkt']);

  return (
    <>
      <PageHeader
        art="arbeit"
        eyebrow="Direkt kaufen"
        title="Warenkorb"
        lead="Prüfen Sie Ihre Positionen, wählen Sie die Versandart und gehen Sie anschließend zur Kasse."
        crumbs={[{ href: '/warenkorb', label: 'Warenkorb' }]}
      />

      <div className="shell py-8 md:py-12">
        {/* Ab lg ein Zwölfer-Raster: Im Leerzustand steht „Passend dazu“ rechts neben der Leerkarte (Komposition 3). */}
        <div className="group/warenkorb lg:grid lg:grid-cols-12 lg:items-start lg:gap-gutter">
          <WarenkorbAnsicht
            shipping={settings.shipping}
            codeLines={codeLines}
            standardArticles={standardArticles}
            catalog={catalog}
            pz88={pz88}
            magtec={magtec}
            werkstatt={werkstattAngaben(settings.company)}
            bildstellen={fotos}
          />

          {/* Mobil Abstand von 64 px zur Summe; unten Platz für die Leiste „Gesamtbetrag · Zur Kasse“ (nur mit Positionen). */}
          <section className="mt-16 pb-24 md:pb-0 lg:col-span-8 lg:mt-0 korb-leer:pb-0 korb-leer:lg:col-span-4">
            <p className="eyebrow"><span className="text-foreground-muted tabular-nums">01</span>Weiterlesen</p>
            <h2 className="mt-3 text-title-sm font-semibold text-foreground">Passend dazu</h2>
            {/* Haarlinienliste, einspaltig: die ganze Zeile ist der Link, der Pfeil rückt bei feinem Zeiger vor (B-06). */}
            <ul className="mt-4 border-t border-border">
              {WEITERE_SEITEN.map((link) => (
                <li key={link.href} className="border-b border-border">
                  <Link
                    href={link.href}
                    className="group flex min-h-touch items-center justify-between gap-3 py-3 text-small font-semibold text-foreground transition-colors duration-quick ease-standard hover:text-primary"
                  >
                    {link.label}
                    <GlyphPfeilRechts
                      size={16}
                      className="shrink-0 text-foreground-muted transition duration-quick ease-standard group-hover:text-primary group-focus-visible:text-primary zeiger:group-hover:translate-x-1"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}

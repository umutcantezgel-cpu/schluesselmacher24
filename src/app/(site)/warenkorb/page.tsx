import type { Metadata } from 'next';
import Link from 'next/link';

import { getAbusMagtec, getBildstellen, getBksPz88, getCodeLines, getCollection, getSettings } from '@/lib/data';
import { fotosFuer } from '@/components/ui/bildstelle';
import { PageHeader } from '@/components/layout/page-header';
import { OhneAnnahmeHinweis } from '@/components/shop/ohne-annahme-hinweis';
import { kaufkarten } from '@/components/shop/zylinder-kauf-abschnitt';
import { werkstattAngaben } from '@/components/vertrauen/werkstatt-zeile';
import { onlineZahlarten } from '@/lib/rechtliches/zahlarten';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { WarenkorbAnsicht } from './warenkorb-ansicht';
import { oeffentlicheEintraege } from '@/lib/beispiele';
import { PZ88_POSITION } from '@/lib/bks-pz88/kern';
import { istBestellbar } from '@/lib/data/shop';
import { kundenvorgaengeAnnehmen } from '@/lib/umgebung';
import { CODE_ANFRAGE_PFAD } from '@/lib/wege/code-anfrage';
import { preiseBestaetigt } from '@/lib/zylindersystem/kern';

export const metadata: Metadata = {
  title: 'Warenkorb',
  description:
    'Ihre Positionen im Überblick: Stückzahl ändern, Versandart wählen und zur Kasse gehen. '
    + 'Gilt für Schlüssel nach Code und für gleichschließende Zylinder.',
  // Der Warenkorb ist persönlich und gehört nicht in den Suchindex.
  robots: { index: false, follow: false },
};

/**
 * „Passend dazu“ (Plan „Direkt kaufen“ 12/2026): zuerst die Wege, die sofort in den Warenkorb führen, dann Recht und
 * Kontakt. „Bestellen“ steht nur, wenn es bestellbare Codelinien gibt, sonst „anfragen“ wie auf der Startseite (R4,
 * A-046); BKS PZ 88 nur mit freigegebenen Preisen. Der Schließplan (A-119, L-05) nur, wenn er eine Kaufkarte ergibt:
 * mit bestellbarer Bauform und ohne Hersteller im Katalog, sonst macht der Planer ein Angebot.
 */
function weitereSeiten({
  codeBestellbar,
  bksFrei,
  schliessplan,
}: {
  codeBestellbar: boolean;
  bksFrei: boolean;
  schliessplan: { href: string; label: string } | null;
}) {
  return [
    ...(bksFrei
      ? [
          { href: PZ88_POSITION.einzel.konfigurator, label: `${PZ88_POSITION.einzel.label} zusammenstellen` },
          { href: PZ88_POSITION.sperr.konfigurator, label: `${PZ88_POSITION.sperr.label} zusammenstellen` },
        ]
      : []),
    { href: '/gleichschliessende-zylinder/konfigurator', label: 'Gleichschließende Zylinder zusammenstellen' },
    ...(schliessplan ? [schliessplan] : []),
    codeBestellbar
      ? { href: '/schluessel-nach-code', label: 'Schlüssel nach Code bestellen' }
      : { href: CODE_ANFRAGE_PFAD, label: 'Schlüssel nach Code anfragen' },
    { href: '/rechtliches/versand-und-zahlung', label: 'Zahlung und Versand' },
    { href: '/rechtliches/widerruf', label: 'Widerruf und Rückgabe' },
    { href: '/service-und-termin/kontakt', label: 'Kontakt' },
  ];
}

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
  const [plan] = kaufkarten(['schliessplan'], { bks: pz88, katalog: catalog });
  const links = weitereSeiten({
    codeBestellbar: oeffentlicheEintraege(codeLines).some((l) => l.active && istBestellbar(l)),
    bksFrei: preiseBestaetigt(pz88),
    schliessplan: plan ? { href: plan.href, label: plan.titel } : null,
  });
  // Schaufenster und Vorschau mit Verwaltung lehnen jede Bestellung beim Absenden ab: das vorher sagen (A-119, V-10).
  const ohneAnnahme = !kundenvorgaengeAnnehmen();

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
        {ohneAnnahme && <OhneAnnahmeHinweis company={settings.company} className="mb-8 md:mb-10" />}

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
            zahlarten={onlineZahlarten()}
          />

          {/* Mobil Abstand von 64 px zur Summe; unten Platz für die Leiste „Gesamtbetrag · Zur Kasse“ (nur mit Positionen). */}
          <section className="mt-16 pb-24 md:pb-0 lg:col-span-8 lg:mt-0 korb-leer:pb-0 korb-leer:lg:col-span-4">
            <h2 className="text-title-sm font-semibold text-foreground">Passend dazu</h2>
            {/* Haarlinienliste, einspaltig: die ganze Zeile ist der Link, der Pfeil rückt bei feinem Zeiger vor (B-06). */}
            <ul className="mt-4 border-t border-border">
              {links.map((link) => (
                <li key={link.href} className="border-b border-border">
                  <Link
                    href={link.href}
                    className="group flex min-h-touch items-center justify-between gap-3 py-3 text-small font-semibold text-foreground transition-colors duration-quick ease-standard hover:text-accent"
                  >
                    {link.label}
                    <GlyphPfeilRechts
                      size={16}
                      className="shrink-0 text-foreground-muted transition duration-quick ease-standard group-hover:text-accent group-focus-visible:text-accent zeiger:group-hover:translate-x-1"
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

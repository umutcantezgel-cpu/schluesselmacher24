import type { Metadata } from 'next';
import Link from 'next/link';

import { getAbusMagtec, getBksPz88, getCodeLines, getCollection, getSettings } from '@/lib/data';
import { paymentStatus } from '@/lib/integrations';
import { onlineZahlarten } from '@/lib/rechtliches/zahlarten';
import { cn } from '@/lib/cn';
import { PageHeader } from '@/components/layout/page-header';
import { OhneAnnahmeHinweis } from '@/components/shop/ohne-annahme-hinweis';
import { kundenvorgaengeAnnehmen } from '@/lib/umgebung';
import { werkstattAngaben } from '@/components/vertrauen/werkstatt-zeile';
import { Section } from '@/components/layout/section';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { KasseFormular } from './kasse-formular';

export const metadata: Metadata = {
  title: 'Kasse',
  description:
    'Kontakt- und Lieferdaten angeben, Bestellübersicht prüfen und die Bestellung abschließen.',
  // Die Kasse ist persönlich und gehört nicht in den Suchindex.
  robots: { index: false, follow: false },
};

const RECHTLICHES = [
  { href: '/rechtliches/agb', label: 'AGB' },
  { href: '/rechtliches/widerruf', label: 'Widerruf und Rückgabe' },
  { href: '/rechtliches/versand-und-zahlung', label: 'Zahlung und Versand' },
  { href: '/rechtliches/datenschutz', label: 'Datenschutz' },
];

/**
 * Die Links der Rechtlichen Hinweise als Haarlinienliste. `seite` ist die Fassung der
 * Seitenspalte neben dem leeren Warenkorb (ab `lg`): einspaltig, ohne Rand rechts vom Text.
 */
function RechtlicheLinks({ seite = false }: { seite?: boolean }) {
  return (
    <ul
      className={
        seite ? 'mt-4 border-t border-border' : 'mt-4 grid border-t border-border sm:grid-cols-2 lg:grid-cols-4'
      }
    >
      {RECHTLICHES.map((link) => (
        <li key={link.href} className="border-b border-border">
          <Link
            href={link.href}
            className={cn(
              'group inline-flex min-h-touch w-full items-center justify-between gap-3 text-small font-semibold text-foreground transition-colors duration-quick hover:text-accent',
              !seite && 'pr-4',
            )}
          >
            {link.label}
            <GlyphPfeilRechts
              size={16}
              className="shrink-0 text-foreground-muted transition-transform duration-quick ease-standard group-hover:text-accent group-focus-visible:text-accent zeiger:group-hover:translate-x-1"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function KassePage() {
  const [settings, codeLines, standardArticles, catalog, pz88, magtec] = await Promise.all([
    getSettings(),
    getCodeLines(false),
    getCollection('standardArticles'),
    getCollection('cylinderCatalog'),
    getBksPz88(),
    getAbusMagtec(),
  ]);

  // Ohne angebundenen Zahlungsdienstleister wird die Bestellung mit dem
  // Zahlungsstatus „offen“ angelegt. Das gehört auf die Seite.
  const zahlung = paymentStatus();
  // Schaufenster und Vorschau mit Verwaltung lehnen die Bestellung beim Absenden ab (OHNE_SPEICHER): das steht jetzt
  // vor dem Ausfüllen da, mit Anruf und E-Mail als Weg (A-119, V-10). Am Absenden selbst ändert sich nichts (G9).
  const nimmtAn = kundenvorgaengeAnnehmen();

  // Ein Wrapper für die ganze Seite. Der Gruppenname gilt für `korb-leer:`: Im leeren Zustand (`.sm24-leerzustand`) stehen die
  // Rechtlichen Hinweise in der Seitenspalte, sonst als Band unten.
  return (
    <div className="group/warenkorb">
      <PageHeader
        eyebrow="Direkt kaufen"
        art="arbeit"
        title="Kasse"
        lead="Geben Sie Ihre Kontaktdaten und die Lieferanschrift an. In der Bestellübersicht sehen Sie, was Sie bestellen und was es kostet."
        crumbs={[
          { href: '/warenkorb', label: 'Warenkorb' },
          { href: '/kasse', label: 'Kasse' },
        ]}
      />

      <div className="shell py-8 md:py-12 lg:grid lg:grid-cols-12 lg:items-start lg:gap-gutter">
        {!nimmtAn && <OhneAnnahmeHinweis company={settings.company} className="mb-8 lg:col-span-12 lg:mb-0" />}

        <KasseFormular
          shipping={settings.shipping}
          codeLines={codeLines}
          standardArticles={standardArticles}
          catalog={catalog}
          pz88={pz88}
          magtec={magtec}
          paymentConfigured={zahlung.configured}
          zahlarten={onlineZahlarten()}
          werkstatt={werkstattAngaben(settings.company)}
          nimmtAn={nimmtAn}
        />

        <section aria-labelledby="kasse-rechtliches-leer" className="hidden lg:col-span-4 korb-leer:lg:block">
          <h2 id="kasse-rechtliches-leer" className="text-title-sm font-semibold text-foreground">
            Rechtliche Hinweise
          </h2>
          <RechtlicheLinks seite />
        </section>
      </div>

      <Section tone="muted" tight labelledBy="kasse-rechtliches" className="korb-leer:lg:hidden">
        <h2 id="kasse-rechtliches" className="text-title font-semibold text-foreground">
          Rechtliche Hinweise
        </h2>
        <RechtlicheLinks />
      </Section>
    </div>
  );
}

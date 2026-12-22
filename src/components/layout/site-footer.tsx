import Link from 'next/link';
import type { ReactNode } from 'react';
import { BewegungSchalter } from '@/components/layout/bewegung-schalter';
import { WerkstattRegal } from '@/components/werkstatt/werkstatt-regal';
import { GlyphWinkelUnten } from '@/components/visual/glyphen/winkel-unten';
import { getRubriken, getSettings } from '@/lib/data';
import { defaults } from '@/lib/data/defaults';
import { FOOTER_CONTENT, FOOTER_LEGAL, KONTO_LINK, NAV_AREAS, WIDERRUF_BUTTON, type NavLink } from '@/lib/navigation';
import { jahrInBerlin } from '@/lib/berliner-zeit';
import { anbieterZeilen, kontakt, standort } from '@/lib/rechtliches/firma';
import { telefonLink } from '@/lib/telefon';
import { kundenkontoVerfuegbar } from '@/lib/umgebung';
import { GrossstaedteFuss } from '@/components/lokal/grossstaedte-fuss';
import { Erreichbarkeit } from '@/components/vertrauen/erreichbarkeit';
import { erreichbarkeit } from '@/lib/erreichbarkeit';
import { BILDREGISTER } from '@/bilder/register';
import { FussWortmarke } from '@/components/layout/fuss-wortmarke';

/**
 * Kennzeichnung generierter Bilder (Fusionslauf, R7): kein Etikett im Bild, sondern ein Satz im
 * Fuß, sobald das Bildregister Bilder enthält. Der Wortlaut ist ein Entwurf zur Prüfung (R10).
 */
export const KI_SATZ = 'Abbildungen auf dieser Website sind teilweise mit KI erstellte Symbolbilder.';

/** Der Satz steht im Fuß, sobald mindestens ein generiertes Bild eingelesen ist. */
export function kiSatzNoetig(register: Readonly<Record<string, unknown>> = BILDREGISTER): boolean {
  return Object.keys(register).length > 0;
}

/**
 * Shop-Seiten ohne eigenen Leistungsbereich: stehen im Anschluss an die Bereiche. Die Übersicht
 * `/shop` zeigt alle Kategorien (FA-10). „Artikel“ fehlt, solange es dort nur Beispielartikel
 * gibt (noindex, Erg. Leitfaden §4).
 */
const FOOTER_SHOP: NavLink[] = [{ href: '/shop', label: 'Alle Shop-Kategorien' }];
// Führt schon eine Rubrik (etwa „Onlineshop“) auf /shop, entfällt der zweite Verweis: ein Ziel nur einmal (A-110).

/** KI-Berater (A-125): Fragen ohne Datenweitergabe, im Anschluss an die Service-Links. */
const FOOTER_BERATER: NavLink[] = [{ href: '/ki-berater', label: 'KI-Berater' }];

/** Für Fachbetriebe (Erg. Leitfaden §7) — im Anschluss an die Service-Links. */
const FOOTER_PARTNER: NavLink[] = [
  { href: '/partner-werden', label: 'Partner werden' },
  { href: '/partner-werden/auftraege-erhalten', label: 'Aufträge für Partner' },
  { href: '/partner-werden/kooperation', label: 'Kooperation für Betriebe' },
];

/** Spaltentitel: 15 / 22 px, 700, normale Schreibung (Dokument 07, Abschnitt 24). */
const titelKlasse = 'mb-3 text-small font-bold text-foreground';

/**
 * Link im Fuß: 15 / 22 px, Zeile 32 px am Desktop, 44 px am Telefon; Hover unterstrichen. Das Polster (10 bzw. 4 px)
 * bleibt innerhalb der Mindesthöhe und gibt einem umbrechenden Link fast dieselbe Luft wie einer einzeiligen Zeile (A-174).
 */
const linkKlasse =
  'inline-flex min-h-touch items-center py-2.5 text-small text-foreground-muted underline-offset-[3px] transition-colors duration-quick hover:text-foreground hover:underline md:min-h-8 md:py-1';

/**
 * Spalte des Fußes. Ab 768 px stehen alle Spalten offen; am Telefon sind die Spalten als
 * Akkordeon (`details`/`summary`) bedienbar, ohne JavaScript.
 */
function FussSpalte({ titel, nav, children }: { titel: string; nav: string; children: ReactNode }) {
  return (
    <nav aria-label={nav} className="border-b border-border pb-6 md:border-0 md:pb-0">
      <details open className="group">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between text-small font-bold text-foreground marker:content-none [&::-webkit-details-marker]:hidden md:min-h-0 md:cursor-default">
          <span>{titel}</span>
          <GlyphWinkelUnten size={20} className="shrink-0 md:hidden" />
        </summary>
        <div className="mt-2 md:mt-3">{children}</div>
      </details>
    </nav>
  );
}

/**
 * Fußbereich: helle Fläche ohne Profillinie. Vier Spalten (Werkstatt und Kontakt, Leistungen,
 * Service, Rechtliches) mit 24 px Abstand, darunter eine Zeile mit ©, Bewegungsschalter und dem
 * Hinweis zu Umsatzsteuer und Versandkosten.
 */
export async function SiteFooter() {
  // Der Fuß steht im Root-Layout jeder Seite: Ist die Datenbank kurz nicht
  // erreichbar, fällt er auf die Standardwerte zurück, statt die Seite zu brechen.
  const settings = await getSettings().catch((error: unknown) => {
    console.error('[fuss] Einstellungen nicht geladen, Standardwerte verwendet', error);
    return defaults.settings();
  });
  const rubriken = await getRubriken().catch((error: unknown) => {
    console.error('[fuss] Rubriken nicht geladen, Standardwerte verwendet', error);
    return defaults.rubriken();
  });
  // Leistungen aus den Rubriken (G-11): alle mit Status „live“, ein Ziel nur einmal; dazu jede
  // Bereichsseite, die keine Rubrik trägt (etwa Service und Termin), damit kein Bestand verloren geht.
  const leistungen: NavLink[] = [];
  for (const r of rubriken.filter((x) => x.status === 'live').sort((a, b) => a.reihenfolge - b.reihenfolge)) {
    if (!leistungen.some((l) => l.href === r.ziel)) leistungen.push({ href: r.ziel, label: r.name });
  }
  for (const area of NAV_AREAS) {
    if (!leistungen.some((l) => l.href === area.href)) leistungen.push({ href: area.href, label: area.label });
  }
  const { company } = settings;
  // Firmenname, Inhaber und Sitz ohne Land — das Land steht im Fuß nicht.
  const anbieter = anbieterZeilen(company).filter((zeile) => zeile !== company.country);
  const kontaktDaten = kontakt(company);
  const telefonHref = telefonLink(kontaktDaten.telefon);
  const werkstatt = standort(company);

  return (
    <footer className="bg-surface-sunken pb-safe-nav">
      <WerkstattRegal />
      <div className="shell pb-8 pt-10">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {/* Werkstatt und Kontakt: Marke, Anschrift, Telefon, Erreichbarkeit im Wortlaut */}
          <div className="border-b border-border pb-6 md:border-0 md:pb-0">
            <p className="flex items-baseline gap-1.5">
              <span className="font-display text-wortmarke font-bold tracking-tight text-foreground">SCHLÜSSELMACHER</span>
              <span className="font-display text-wortmarke font-bold tracking-tight text-accent">24</span>
            </p>
            <p className="mt-3 max-w-xs text-small text-foreground-muted">
              Fachbetrieb für Autoschlüssel, Schlüssel- und Schließtechnik, elektronische
              Zutrittslösungen und Sicherheitstechnik.
            </p>

            {/*
              Solange die Firmendaten Platzhalter sind, entfällt die Anschrift. Den Hinweis
              sieht nur die Redaktion beim Entwickeln, nie ein Besucher (D-016, MENSCHEN M-01).
            */}
            {company.isPlaceholder ? (
              process.env.NODE_ENV !== 'production' && (
                <p className="mt-6 rounded-sm border border-warning/30 bg-warning-soft px-3 py-2 text-caption font-semibold text-foreground">
                  Hinweis für die Redaktion: Firmendaten sind noch Platzhalter.
                </p>
              )
            ) : (
              <>
                <address className="mt-6 text-small not-italic text-foreground-muted">
                  {anbieter.map((zeile) => (
                    <span key={zeile} className="block">
                      {zeile}
                    </span>
                  ))}
                  {kontaktDaten.telefon && (
                    <span className="block">
                      {telefonHref ? (
                        <a
                          href={telefonHref}
                          className="inline-flex min-h-touch items-center tabular-nums transition-colors duration-quick hover:text-foreground hover:underline md:min-h-8"
                        >
                          {kontaktDaten.telefon}
                        </a>
                      ) : (
                        <span className="tabular-nums">{kontaktDaten.telefon}</span>
                      )}
                    </span>
                  )}
                  {kontaktDaten.email && (
                    <a
                      href={`mailto:${kontaktDaten.email}`}
                      className="inline-flex min-h-touch items-center transition-colors duration-quick hover:text-foreground hover:underline md:min-h-8"
                    >
                      {kontaktDaten.email}
                    </a>
                  )}
                </address>
                {werkstatt && (
                  <div className="mt-6">
                    <p className={titelKlasse}>{werkstatt.label}</p>
                    <address className="text-small not-italic text-foreground-muted">
                      {werkstatt.street}
                      <br />
                      {werkstatt.postalCode} {werkstatt.city}
                    </address>
                  </div>
                )}
              </>
            )}

            <div className="mt-6">
              <p className={titelKlasse}>Erreichbarkeit</p>
              <Erreichbarkeit angabe={erreichbarkeit(settings)} className="max-w-md" />
            </div>
          </div>

          <FussSpalte titel="Leistungen" nav="Leistungen">
            <ul>
              {[...leistungen, ...FOOTER_SHOP.filter((shop) => !leistungen.some((l) => l.href === shop.href))].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkKlasse}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </FussSpalte>

          <FussSpalte titel="Service" nav="Service">
            <ul>
              {[...FOOTER_CONTENT, ...(kundenkontoVerfuegbar() ? [KONTO_LINK] : []), ...FOOTER_BERATER, ...FOOTER_PARTNER].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} prefetch={link === KONTO_LINK ? false : undefined} className={linkKlasse}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </FussSpalte>

          <FussSpalte titel="Rechtliches" nav="Rechtliches">
            <ul>
              {FOOTER_LEGAL.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={
                      // Widerrufsbutton gut sichtbar hervorgehoben (Pflicht seit 19.06.2026)
                      link.href === WIDERRUF_BUTTON.href
                        ? `${linkKlasse} font-semibold text-foreground underline decoration-border-strong underline-offset-2`
                        : linkKlasse
                    }
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </FussSpalte>
        </div>

        {/* Großstädte nach Bundesland, aufklappbar (L-063, Auftrag „Lokal“). */}
        <GrossstaedteFuss />

        {/* Nebeneinander erst ab lg: Bei 768 px brachen Jahr und Name, Steuerhinweis und „Bewegung: an“ je zweizeilig um
            (Tablet, A-177). Darunter stehen sie wie am Telefon untereinander. */}
        <div className="mt-8 flex flex-col gap-2 border-t border-border pt-6 text-small text-foreground-muted lg:flex-row lg:items-center lg:justify-between">
          <p>© {jahrInBerlin()} SCHLÜSSELMACHER24</p>
          <BewegungSchalter className="-ml-2 self-start lg:order-last lg:ml-0 lg:self-auto" />
          <p>Preise inklusive gesetzlicher Umsatzsteuer, zuzüglich Versandkosten.</p>
        </div>
        {kiSatzNoetig() && <p className="mt-4 text-small text-foreground-muted">{KI_SATZ}</p>}
        {/* Wortmarke am unteren Ende des Fußes: dekorative Kontur, Name steht im Fuß als Text (aria-hidden). */}
        <FussWortmarke />
      </div>
    </footer>
  );
}

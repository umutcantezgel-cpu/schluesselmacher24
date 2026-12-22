import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

import { schriftKlassen } from '@/fonts/schriften';
import { SCHWEBE_STARTSKRIPT } from '@/components/kontakt/schwebe-start';
import { INTROSKRIPT, STARTSKRIPT } from '@/lib/bewegung';
import { Topbar } from '@/components/layout/topbar';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { MobileActionBar } from '@/components/layout/mobile-action-bar';
import { EinwilligungHinweis } from '@/components/statistik/einwilligung-hinweis';
import { GoogleAnalytics } from '@/components/statistik/google-analytics';
import { JsonLd, localBusinessSchema } from '@/components/seo/json-ld';
import { WarenkorbSchublade } from '@/components/warenkorb/warenkorb-schublade';
import { SchwebeKnoepfe } from '@/components/kontakt/schwebe-knoepfe';
import { SeitenUebergang } from '@/components/visual/motion/seiten-uebergang';
import { ladeKategorieKauf, ladeMenueKaufwege } from '@/components/shop/zylinder-kauf-abschnitt';
import { getCodeLines, getCollection, getKategorien, getRubriken, getSettings, getShopKategorien } from '@/lib/data';
import { defaults } from '@/lib/data/defaults';
import { erreichbarkeit } from '@/lib/erreichbarkeit';
import { navigationsGruppen, shopMenue, SHOP_HREF, type ShopMenue } from '@/lib/navigation';
import { kontakt } from '@/lib/rechtliches/firma';
import { telefonLink } from '@/lib/telefon';
import { whatsappNummer } from '@/lib/whatsapp';
import { getSiteUrl } from '@/lib/site-url';
import { gaMessId } from '@/lib/statistik';
import { googleVerifizierung, indexierungErlaubt, kundenkontoVerfuegbar } from '@/lib/umgebung';
import { FARBVARIANTE } from '@/lib/visual/area-theme';
import { MotionProvider } from '@/components/visual/motion/motion-provider';
import { ScrollHud } from '@/components/visual/motion/scroll-hud';
import { anzahlJeKategorie, istTeileliste, kategorieWeg } from './shop/kategorie-weg';

import './globals.css';

/* Schriften: ruhig und technisch, gut lesbar auf kleinen Bildschirmen; lokal aus src/fonts (A-003). */

const siteUrl = getSiteUrl();
/** Google Analytics 4 nur mit Mess-ID — ohne sie wird nichts davon geladen. */
const gaId = gaMessId();
const googleBestaetigung = googleVerifizierung();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'SCHLÜSSELMACHER24 — Autoschlüssel, Schließtechnik und Sicherheitstechnik',
    template: '%s | SCHLÜSSELMACHER24',
  },
  description:
    'Autoschlüssel nachmachen und programmieren, Schlüssel nach Code und Vorlage, '
    + 'gleichschließende Zylinder, Schließanlagen, elektronische Zutrittslösungen und '
    + 'Sicherheitstechnik.',
  applicationName: 'SCHLÜSSELMACHER24',
  // Keine canonical-Vorgabe hier: Sie würde an jede Seite ohne eigene Angabe
  // vererbt und erklärte sie zur Kopie der Startseite. Jede indexierbare Seite
  // setzt ihre eigene (geprüft in src/app/(site)/canonical.test.ts).
  // Aus demselben Grund keine og:url: Seiten ohne eigenes openGraph erben das
  // Objekt vollständig, und Facebook/LinkedIn zeigten sonst die Startseite.
  openGraph: {
    type: 'website',
    locale: 'de_DE',
    siteName: 'SCHLÜSSELMACHER24',
  },
  // Außerhalb der Produktion (Vorschau, lokal) auf noindex: Seiten ohne eigene Angabe erben das;
  // Seiten mit eigenem `robots` setzen ohnehin `index: false` (Erg. Leitfaden §4).
  // Große Bildvorschau und volle Ausschnitte für Suchmaschinen (AUFTRAG Abschnitt 13, A-186).
  robots: indexierungErlaubt()
    ? { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 }
    : { index: false, follow: false },
  ...(googleBestaetigung ? { verification: { google: googleBestaetigung } } : {}),
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  // Viewport-Metadaten verlangen einen Farbwert; er entspricht dem Seitenhintergrund (`--background`
  // in globals.css, Weiß in beiden Farbvarianten; Dokument 06, 12.4).
  themeColor: '#ffffff',
};

/**
 * Block „Shop“ im Menü (A-110): dieselben sichtbaren Hauptkategorien und Zahlen wie /shop, je mit ihrem Weg.
 * Ist die Datenbank kurz nicht erreichbar, entfällt der Block, statt die Seite zu brechen.
 */
async function ladeShopMenue(): Promise<ShopMenue | null> {
  try {
    const [sichtbar, alle, lines, artikel] = await Promise.all([
      getShopKategorien(),
      getKategorien(),
      getCodeLines(),
      getCollection('standardArticles'),
    ]);
    const haupt = sichtbar.filter((k) => !k.eltern);
    const anzahlen = anzahlJeKategorie(alle, haupt, { codeprodukte: lines, artikel });
    const ersteArtikelId = haupt.find((k) => k.art === 'artikel')?.id;
    // Wie /shop und /artikel: Stehen dort sofort bestellbare Zylinder, führt die erste Artikel-Kategorie auch ohne
    // Artikel auf ihre Liste statt zur Anfrage (A-120).
    const zylinder = (await ladeKategorieKauf(ersteArtikelId))?.zeigt ?? false;
    return shopMenue(
      haupt.map((kategorie) => {
        const anzahl = anzahlen.get(kategorie.id) ?? 0;
        const weg = kategorieWeg(kategorie, anzahl, kategorie.id === ersteArtikelId, { zylinder });
        // Eine Zahl gibt es nur, wo Produkte gezählt werden: Codeprodukte, Artikel und die Liste der Gehäuse
        // und Ersatzteile. Konfigurator und übrige Anfragen zeigen keine „(0)“ (A-110, R4).
        const zaehltProdukte =
          kategorie.art === 'codeprodukte' ||
          kategorie.art === 'artikel' ||
          (kategorie.art === 'anfrage' && istTeileliste(kategorie.ziel));
        return {
          key: kategorie.id,
          label: kategorie.name,
          href: weg.href || `${SHOP_HREF}#${kategorie.slug}`,
          anzahl: zaehltProdukte ? anzahl : null,
        };
      }),
    );
  } catch (error: unknown) {
    console.error('[kopf] Shop-Menü nicht geladen, Block entfällt', error);
    return null;
  }
}

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  // Navigation aus den Rubriken (G-08, G-11). Ist die Datenbank kurz nicht erreichbar, gelten die
  // Standardwerte wie im Fuß, statt die Seite zu brechen.
  const [rubriken, settings, shop, kauf] = await Promise.all([
    getRubriken().catch((error: unknown) => {
      console.error('[kopf] Rubriken nicht geladen, Standardwerte verwendet', error);
      return defaults.rubriken();
    }),
    getSettings().catch(() => defaults.settings()),
    ladeShopMenue(),
    // Direkt bestellbare Zylinderwege im Menü (A-119, V-01); ohne Daten bleibt das Menü wie bisher.
    ladeMenueKaufwege(),
  ]);
  const gruppen = navigationsGruppen(rubriken, kauf);
  const nummer = kontakt(settings.company).telefon;
  const telefon = nummer ? { anzeige: nummer, href: telefonLink(nummer) } : null;
  // Erreichbarkeit im Wortlaut der Einstellungen (R9, FA-23): Topbar oben, Menü am Ende.
  const { kernaussage, zeilen } = erreichbarkeit(settings);
  // WhatsApp-Knopf nur mit gültiger Nummer aus den Einstellungen (A-166).
  const whatsapp = whatsappNummer(settings.company.whatsapp) ? settings.company.whatsapp : undefined;

  return (
    <html
      lang="de"
      className={`${schriftKlassen} h-full`}
      // Next setzt bei Seitenwechseln kurz `scroll-behavior: auto`, damit nur Sprünge im Inhalt gleiten (Next 16,
      // node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md, „Scroll Behavior Override“).
      data-scroll-behavior="smooth"
      // D-FARBE (A-092): Variante A schaltet die Handlungsfarbe in globals.css auf Orange.
      data-farbe={FARBVARIANTE === 'A' ? 'a' : undefined}
      suppressHydrationWarning
    >
      <head>
        {/* Bewegung an oder ruhig, vor dem ersten Rendern (A-007): setzt html[data-bewegung]. */}
        <script dangerouslySetInnerHTML={{ __html: STARTSKRIPT }} />
        {/* Eingangsvorhang der Startseite (A-176): setzt html.sm24-intro nur beim Aufruf von außen. */}
        <script dangerouslySetInnerHTML={{ __html: INTROSKRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        {/* Der Betrieb als feste Kennung auf jeder Seite (FA-25-08); Seiten verweisen per @id darauf.
            Gedeckt durch den Fuß jeder Seite: Anschrift, Telefon, Erreichbarkeit (R8). */}
        <JsonLd data={localBusinessSchema(settings)} />
        <a
          href="#inhalt"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-skip focus:rounded-feld focus:bg-primary focus:px-4 focus:py-3 focus:text-small focus:font-semibold focus:text-primary-foreground"
        >
          Zum Inhalt springen
        </a>

        {/* Bewegungslaufzeit (Motion-Paket M0): Funktionen laden nach dem ersten Rendern nach. */}
        <MotionProvider>
          {/* Erreichbarkeit über dem Kopf (Dokument 07, Abschnitt 1); der Kopf steht im Fluss, `main` braucht keinen Abstand. */}
          <Topbar kernaussage={kernaussage} zeilen={zeilen} telefon={telefon} />
          <SiteHeader gruppen={gruppen} telefon={telefon} erreichbarkeit={{ kernaussage, zeilen }} shop={shop} konto={kundenkontoVerfuegbar()} />

          <main id="inhalt" className="flex-1">
            {children}
          </main>
          {/* Weicher Seitenwechsel bei jeder Navigation über Links (A-176). */}
          <SeitenUebergang />

          <SiteFooter />
          <MobileActionBar telefonHref={telefon?.href} />
          <ScrollHud />
          {/* Einmal im Layout; der Warenkorbknopf im Kopf öffnet sie. */}
          <WarenkorbSchublade />
          {/* KI-Berater rechts auf jeder Seite und WhatsApp darunter (A-166). Das Skript davor entscheidet, ob sie im
              ersten Bildschirm warten, bevor der Browser sie malt (A-177). */}
          <script dangerouslySetInnerHTML={{ __html: SCHWEBE_STARTSKRIPT }} />
          <SchwebeKnoepfe whatsapp={whatsapp} />
        </MotionProvider>
        {gaId && (
          <>
            <GoogleAnalytics messId={gaId} />
            <EinwilligungHinweis />
          </>
        )}
      </body>
    </html>
  );
}

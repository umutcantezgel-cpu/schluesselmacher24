import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { withPayload } from '@payloadcms/next/withPayload';
import type { NextConfig } from 'next';

import { KURZE_RECHTSADRESSEN } from './src/lib/rechtliches/kurzadressen';
import { VIDEO_RAHMEN_HOST, videoRahmenAlias, videosFreiBei } from './src/lib/tutorials/freigabe';
import { suchmaschinenKopfzeilen } from './src/lib/umgebung';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const isDev = process.env.NODE_ENV === 'development';
/** Google Analytics 4 (nur nach Einwilligung geladen): Freigaben in der CSP nur mit gültiger Mess-ID. */
const mitStatistik = /^G-[A-Z0-9]{4,20}$/.test(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim().toUpperCase() ?? '');
const GA_SKRIPT = ' https://www.googletagmanager.com';
const GA_VERBINDUNG = ' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com';
/** Video-Einbettung (FA-INHALT-01B): der Rahmen von youtube-nocookie.com nur mit dem Schalter `SM24_VIDEOS=an`. */
const mitVideos = videosFreiBei(process.env.SM24_VIDEOS);
/**
 * Ohne Schalter ersetzt ein Alias den Client-Baustein der Einbettung durch einen leeren Serverbaustein
 * (FA-INHALT-01C, A-076): So lädt keine Seite Skript der Einbettung. Mit Schalter kein Alias.
 */
const videoAlias = videoRahmenAlias(mitVideos);

/**
 * Schaufenster-Schalter aus scripts/schaufenster.json (`aktiv`), beim Build gelesen. Fehlt die Datei oder ist
 * sie ungültig, ist er aus — wie in scripts/build.mjs. Der Server-Code fragt `schaufensterSchalter()` in
 * src/lib/umgebung.ts; die Datei selbst liegt nicht im Bundle. Deshalb setzt `env` unten den Wert als
 * `SM24_SCHAUFENSTER_DATEI` wörtlich in den Code ein (auch in Vercel-Funktionen, die next.config.ts nie lesen).
 * `headers()` läuft dagegen im Build-Prozess selbst und liest process.env: dort derselbe Wert.
 * SM24_SCHAUFENSTER aus der Umgebung geht zur Laufzeit weiter vor.
 */
function schaufensterDatei(): '1' | '0' {
  try {
    const inhalt = JSON.parse(readFileSync(path.join(dirname, 'scripts', 'schaufenster.json'), 'utf8')) as { aktiv?: unknown };
    return inhalt.aktiv === true ? '1' : '0';
  } catch {
    return '0';
  }
}
const SCHAUFENSTER_DATEI = schaufensterDatei();
process.env.SM24_SCHAUFENSTER_DATEI = SCHAUFENSTER_DATEI;

/**
 * Content-Security-Policy.
 * - `blob:` in img-src: Fotovorschau beim Hochladen (URL.createObjectURL).
 * - `form-action` erlaubt die Weiterleitung zum Stripe-Checkout. Der Checkout
 *   ist gehostet (Weiterleitung zu checkout.stripe.com), deshalb braucht es
 *   weder Stripe-Skripte noch -Frames: script-src, frame-src und connect-src
 *   bleiben unverändert.
 * - `connect-src 'self'`: Uploads laufen über die eigene Route, nie direkt
 *   in den Bucket. Fotos liefert Payload über /api/medien/file/… aus; next/image
 *   lädt sie als lokale Pfade, `images` braucht deshalb keine Freigaben.
 * - `frame-ancestors 'self'`: die eigene Seite darf sich für die Live-Vorschau
 *   im Backend einbetten, fremde Seiten nicht.
 * - `'unsafe-eval'` nur in der Entwicklung (React-Fehlerüberlagerung).
 * - Google Analytics: script-src und connect-src für Google nur, wenn eine
 *   Mess-ID gesetzt ist (Bilder sind über `https:` ohnehin erlaubt).
 * - Videos: `frame-src` nur mit dem Schalter `SM24_VIDEOS=an`, dann genau der
 *   Rahmen von www.youtube-nocookie.com; `'self'` hält die eigenen Rahmen so
 *   offen wie bisher über default-src. Kein Skript, keine Verbindung und kein
 *   Bild von YouTube. Ohne Schalter bleibt die Richtlinie Zeichen für Zeichen gleich.
 */
function csp(): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}${mitStatistik ? GA_SKRIPT : ''}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    `connect-src 'self'${mitStatistik ? GA_VERBINDUNG : ''}`,
    ...(mitVideos ? [`frame-src 'self' ${VIDEO_RAHMEN_HOST}`] : []),
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self' https://checkout.stripe.com",
    "frame-ancestors 'self'",
  ].join('; ');
}

/**
 * KI-Berater (A-125): Richtlinie nur für /ki-berater, sein Fenster in der Seitenleiste (/berater-fenster, A-166)
 * und den Rechen-Worker des Modells.
 * - `'wasm-unsafe-eval'`: WebLLM übersetzt die Modellbibliothek (WebAssembly) im Browser; kein `eval` für JavaScript.
 * - connect-src: einmaliger Download der Modelldateien von Hugging Face (Weiterleitung auf deren CDN unter
 *   hf.co) und der Modellbibliothek von raw.githubusercontent.com, erst nach Einwilligung auf der Seite.
 *   Jede Datei steht mit Größe und SHA-256 in src/lib/berater/modell-lock.json und wird vor der ersten
 *   Antwort geprüft. Keine Frage und keine Antwort geht über diese Verbindungen.
 * - `worker-src 'self' blob:`: der Worker kommt aus dem eigenen Build.
 */
const BERATER_VERBINDUNG = ' https://huggingface.co https://*.huggingface.co https://*.hf.co https://raw.githubusercontent.com';

function cspBerater(): string {
  return csp()
    .split('; ')
    .map((teil) => {
      if (teil.startsWith('script-src ')) return `${teil} 'wasm-unsafe-eval'`;
      if (teil.startsWith('connect-src ')) return `${teil}${BERATER_VERBINDUNG}`;
      return teil;
    })
    .concat("worker-src 'self' blob:")
    .join('; ');
}

/**
 * Adressen, die einen Zugangsschlüssel tragen (Bestellung, Kundenkonto, Auftragsbestätigung, Terminbuchung, Widerruf).
 * `strict-origin` nennt nur die Domain, nie Pfad oder Schlüssel. `no-referrer` wäre hier falsch: Der Browser schickt dann
 * bei einem Formular ohne geladenes JavaScript „Origin: null“, und Next lehnt die Server-Aktion ab (M-2112b).
 */
const SEITEN_MIT_SCHLUESSEL = [
  '/bestellung/:path*',
  '/konto/:path*',
  '/auftrag-bestaetigen/:path*',
  '/autoschluessel/termin-buchen/:path*',
  '/rechtliches/widerruf/erklaeren',
];

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp() },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // camera=() blockiert nur getUserMedia; die Kameraaufnahme über
  // <input capture> bleibt davon unberührt.
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=(), browsing-topics=()' },
  // Fremde Fenster bekommen keinen Zugriff auf diese Seite (Schutz gegen Tabnabbing und seitenübergreifende Lecks);
  // der Checkout ist eine Weiterleitung, kein Popup, und bleibt davon unberührt (A-125).
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'X-Permitted-Cross-Domain-Policies', value: 'none' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Schaufenster-Schalter für den Server-Code (siehe schaufensterDatei oben); kein Geheimnis, nur '1' oder '0'.
  env: { SM24_SCHAUFENSTER_DATEI: SCHAUFENSTER_DATEI },
  experimental: {
    /*
     * CSS als <style> im Kopf statt als eigene Datei: Auf langsamen Leitungen entfällt die
     * Anfrage samt Latenz vor dem ersten Zeichnen (Tailwind hält das CSS klein). Gemessen am
     * Produktionsbuild, mobil gedrosselt: Startseite LCP 1,09 → 0,62 s (E7-L-43, D-050).
     */
    inlineCss: true,
  },
  /*
   * pdfkit liest seine Schriftmaße zur Laufzeit aus eigenen Dateien und bleibt deshalb ungebündelt
   * (A-004, E3-OPUS-04). Die Schriften der Vorgangsblätter liest src/lib/pdf/schriften.ts zur
   * Laufzeit; sie müssen in jeder Funktion liegen, die ein Blatt erzeugt (Admin-Abruf, Betriebsmail
   * aus den Anfragewegen), daher für alle Routen.
   */
  serverExternalPackages: ['pdfkit'],
  /*
   * Bilder des Fusionslaufs (Dokument 08, Abschnitt 20; Dokument 17): AVIF vor WebP, sonst das Original.
   * Erlaubte Qualitäten: 60 für den Hero, 75 Standard, 85 für Produktbilder (seit Next 16 Pflichtliste).
   */
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [60, 75, 85],
  },
  outputFileTracingIncludes: {
    '/*': ['./content/**/*'],
    '/**': [
      './src/fonts/pdf/*.woff',
      './node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff',
      './node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff',
      './node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-ext-400-normal.woff',
      './node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-ext-600-normal.woff',
      './node_modules/pdfkit/js/data/*.afm',
    ],
  },
  turbopack: {
    root: path.resolve(dirname),
    ...(Object.keys(videoAlias).length > 0 ? { resolveAlias: videoAlias } : {}),
  },
  // Nur relevant, falls mit `next build --webpack` gebaut wird.
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    };
    // Gleicher Alias wie bei Turbopack; `$` heißt: nur genau dieser Import.
    for (const [modul, ersatz] of Object.entries(videoAlias)) {
      webpackConfig.resolve.alias = { ...webpackConfig.resolve.alias, [`${modul}$`]: path.resolve(dirname, ersatz) };
    }
    return webpackConfig;
  },
  async headers() {
    // Suchmaschinen: noindex als Kopfzeile für jede Adresse außer der Produktionsdomain (FA-25-20, FA-SEO-01C).
    return [
      { source: '/(.*)', headers: securityHeaders },
      // Spätere Einträge überschreiben gleiche Kopfzeilen (Next-Doku „Header Overriding Behavior“).
      { source: '/ki-berater', headers: [{ key: 'Content-Security-Policy', value: cspBerater() }] },
      // Derselbe Berater als Fenster in der Seitenleiste jeder Seite (A-166); noindex steht in seinem Layout.
      { source: '/berater-fenster', headers: [{ key: 'Content-Security-Policy', value: cspBerater() }] },
      /*
       * Ein Worker bekommt die Richtlinie aus der Antwort auf sein eigenes Skript, nicht von der Seite. Turbopack
       * startet jeden Worker über diesen Einstieg (einziger Worker der Website: der KI-Berater); er lädt die
       * Modelldateien und übersetzt die WebAssembly-Bibliothek, braucht also dieselbe Richtlinie wie /ki-berater.
       */
      // Lokal liegen die Skripte unter /_next/static/chunks, auf Vercel unter /_next/static/immutable/chunks.
      { source: '/_next/static/chunks/:datei(turbopack-worker-[\\w-]+\\.js)', headers: [{ key: 'Content-Security-Policy', value: cspBerater() }] },
      { source: '/_next/static/immutable/chunks/:datei(turbopack-worker-[\\w-]+\\.js)', headers: [{ key: 'Content-Security-Policy', value: cspBerater() }] },
      // Seiten mit Zugangsschlüssel in der Adresse (A-169): gar kein Referer, auch nicht der Ursprung.
      ...SEITEN_MIT_SCHLUESSEL.map((source) => ({ source, headers: [{ key: 'Referrer-Policy', value: 'strict-origin' }] })),
      // Kundenkonto (E-14): nirgends zwischengespeichert. Das noindex steht in den Metadaten jeder Seite.
      { source: '/konto/:path*', headers: [{ key: 'Cache-Control', value: 'private, no-store' }] },
      // Bildfolgen der Schau (A-197): Der Ordner trägt seine Fassung, die Dateien ändern sich nie.
      { source: '/schau/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      ...suchmaschinenKopfzeilen(),
    ];
  },
  async redirects() {
    return [
      // Frühere Adressen mit verlorenem Akzent (Datenmigration 20261025 „leitfaden_daten“).
      { source: '/autoschluessel/marken/koda', destination: '/autoschluessel/marken/skoda', permanent: true },
      { source: '/autoschluessel/marken/koda/:model', destination: '/autoschluessel/marken/skoda/:model', permanent: true },
      { source: '/autoschluessel/marken/renault/m-gane', destination: '/autoschluessel/marken/renault/megane', permanent: true },
      // Entfallene Positionen (REQ-53): elektrisch gesteuerte Fluchttüranlage, Notausgangsverschluss, Panik- und Alarmtaster.
      { source: '/sicherheitstechnik/panik-und-alarmtaster', destination: '/sicherheitstechnik', permanent: true },
      { source: '/artikel/notausgangsverschluss', destination: '/artikel/panikschloss-auf-anfrage', permanent: true },
      { source: '/artikel/elektrisch-gesteuerte-fluchttueranlage', destination: '/artikel/kategorie/panikschloesser', permanent: true },
      // Die vier BKS-Panikschlösser stehen in einem Artikel mit Auswahl der Panikfunktion (REQ-52).
      ...['18', '19', '21', '23'].map((serie) => ({
        source: `/artikel/bks-panikschloss-serie-${serie}`,
        destination: '/artikel/panikschloss-auf-anfrage',
        permanent: true,
      })),
      // Der eigene Schließplan-Planer ist entfallen (REQ-36): Es gibt nur noch den Konfigurator für Schließanlagen.
      { source: '/schliessanlagen/konfigurator/schliessplan', destination: '/schliessanlagen/konfigurator', permanent: true },
      { source: '/schliessanlagen/konfigurator/schliessplan/pdf', destination: '/schliessanlagen/konfigurator', permanent: true },
      // Kurze Adressen der Rechtstexte, wie Besucher und Prüfdienste sie eintippen. Die Namen
      // sind für eigene Seiten gesperrt (RESERVIERTE_NAMEN), die Texte selbst bleiben unverändert.
      ...KURZE_RECHTSADRESSEN.map(([source, destination]) => ({ source, destination, permanent: true })),
      // Zylinder nach Maß (REQ-22): „Sperrschließung“ heißt nur noch das System mit Sicherungskarte.
      { source: '/bks-pz-88/sperrschliessung', destination: '/bks-pz-88/gleichschliessend', permanent: true },
      { source: '/abus-magtec/gleichschliessend', destination: '/abus-magtec/sperrschliessung', permanent: true },
    ];
  },
};

const withCms = withPayload(nextConfig, { devBundleServerPackages: false });

// Payload hängt eine Header-Regel für alle Pfade an (Farbschema-Hinweise für
// das Backend). Auf der öffentlichen Seite ist sie überflüssig und stört das
// Caching — deshalb auf /admin begrenzen.
const payloadHeaders = withCms.headers;
withCms.headers = async () => {
  const rules = (await payloadHeaders?.()) ?? [];
  return rules.map((rule) =>
    rule.source === '/:path*' && rule.headers.some((h) => h.key === 'Critical-CH')
      ? { ...rule, source: '/admin/:path*' }
      : rule,
  );
};

export default withCms;

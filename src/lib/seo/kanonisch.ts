import type { Metadata } from 'next';

import { VORHANDENE_ROUTEN, adressePruefen } from '../../payload/hooks/seiten-adresse-pruefung';
import type { SeoFields } from '../types';
import { PRODUKTIONSDOMAIN } from '../umgebung';

/* ==========================================================================
   Canonical aus dem Admin (FA-SEO-01D, FA-22-42 bis FA-22-45)

   Eine Stelle entscheidet, welche Adresse eine Seite als ihre Hauptadresse
   meldet: der Eintrag im Feld „Canonical (nur bei Bedarf)“ der SEO-Angaben,
   wenn er gültig ist, sonst die Adresse, die die Seite selbst berechnet.

   - Erlaubt sind nur Adressen dieser Website: ein Pfad ab „/“ oder eine volle
     https-Adresse auf der eigenen Domain (wird auf den Pfad gekürzt).
   - Abgelehnt: fremde Domains, andere Protokolle, Backend, Schnittstellen,
     Kasse, Warenkorb, Bestell- und Vorgangsseiten, Suchteil und Sprungmarke.
   - „Nicht in Suchmaschinen aufnehmen“ gewinnt: Mit dem Haken gilt der Eintrag
     nicht, die Seite meldet ihre eigene Adresse und steht auf noindex.
   - Zeigt der Eintrag auf die eigene Adresse der Seite, gilt er als leer.
   Strukturdaten und Brotkrumen lesen den Eintrag nicht; sie behalten die
   eigene Adresse der Seite.

   Ohne Laufzeit-Importe außer reinen Listen: Die Feldprüfung im Admin
   (src/payload/fields/gemeinsam.ts) nutzt dieselben Regeln.
   ========================================================================== */

/** Meldungen der Feldprüfung im Admin, in Alltagssprache. */
export const CANONICAL_MELDUNG = {
  form: 'Bitte einen Pfad dieser Website eintragen, etwa /autoschluessel/nachmachen: mit Schrägstrich am Anfang, nur Kleinbuchstaben, Ziffern und Bindestriche.',
  fremd: 'Hier sind nur Adressen dieser Website erlaubt. Eine Adresse auf einer anderen Domain nimmt das Feld nicht an.',
  protokoll: 'Bitte nur den Pfad ab dem Schrägstrich oder eine Adresse mit https:// eintragen.',
  suchteil: 'Bitte ohne Fragezeichen und ohne #: Gemeint ist immer die ganze Seite.',
  gesperrt: 'Diese Adresse ist keine öffentliche Inhaltsseite (Backend, Kasse, Warenkorb, Bestellung oder Vorgang). Bitte eine Inhaltsseite wählen.',
  unbekannt: 'Diese Adresse gibt es auf der Website nicht. Bitte die Adresse der Hauptseite aus der Adresszeile des Browsers übernehmen.',
} as const;

/** Domains, deren volle Adressen das Feld annimmt (und auf den Pfad kürzt). */
export const EIGENE_DOMAINS: readonly string[] = [PRODUKTIONSDOMAIN, `www.${PRODUKTIONSDOMAIN}`];

/**
 * Bereiche, die nie Hauptadresse einer Seite sein dürfen: Backend, Schnittstellen, Kasse, Warenkorb,
 * Bestell- und Vorgangsseiten, Kundenkonto. Gilt für den Pfad selbst und alles darunter.
 */
export const CANONICAL_GESPERRT: readonly string[] = [
  '/admin',
  '/api',
  '/kasse',
  '/warenkorb',
  '/bestellung',
  '/konto',
  '/auftrag-bestaetigen',
  '/autoschluessel/termin-buchen',
  '/service-und-termin/terminstatus',
];

const ABSCHNITT = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SCHEMA = /^[a-z][a-z0-9+.-]*:/i;

/** Ergebnis des Lesens: leer, ein gültiger Pfad oder eine Meldung. */
export type CanonicalEintrag = { pfad: string } | { fehler: string } | null;

/** Pfad ohne Schrägstrich am Ende (außer der Startseite „/“). */
function ohneSchlussStrich(pfad: string): string {
  return pfad.length > 1 ? pfad.replace(/\/+$/, '') || '/' : pfad;
}

/** Prüft einen Pfad ab „/“ (ohne Suchteil und Sprungmarke). */
function pfadPruefen(roh: string): CanonicalEintrag {
  const pfad = ohneSchlussStrich(roh);
  if (pfad === '/') return { pfad };
  const abschnitte = pfad.slice(1).split('/');
  if (!abschnitte.every((teil) => ABSCHNITT.test(teil))) return { fehler: CANONICAL_MELDUNG.form };
  if (CANONICAL_GESPERRT.some((bereich) => pfad === bereich || pfad.startsWith(`${bereich}/`))) {
    return { fehler: CANONICAL_MELDUNG.gesperrt };
  }
  // Der erste Abschnitt muss eine Route der Website sein oder (einzeln) die Adresse einer eigenen Inhaltsseite.
  const [erster] = abschnitte;
  const bekannt = VORHANDENE_ROUTEN.includes(erster) || (abschnitte.length === 1 && adressePruefen(erster) === null);
  return bekannt ? { pfad } : { fehler: CANONICAL_MELDUNG.unbekannt };
}

/**
 * Liest einen Eintrag: `null` für leer, `{ pfad }` für eine erlaubte Adresse (volle Adressen der eigenen
 * Domain gekürzt, ohne Schrägstrich am Ende), sonst `{ fehler }` mit der Meldung für den Admin.
 */
export function canonicalLesen(wert: unknown): CanonicalEintrag {
  if (typeof wert !== 'string') return null;
  const text = wert.trim();
  if (!text) return null;
  if (/\s/.test(text)) return { fehler: CANONICAL_MELDUNG.form };
  // „//host/…“ und Rückstriche führen in Browsern auf fremde Hosts.
  if (text.startsWith('//') || text.includes('\\')) return { fehler: CANONICAL_MELDUNG.fremd };
  if (text.includes('?') || text.includes('#')) return { fehler: CANONICAL_MELDUNG.suchteil };
  if (text.startsWith('/')) return pfadPruefen(text);

  const mitSchema = SCHEMA.test(text);
  if (mitSchema && !/^https:\/\//i.test(text)) return { fehler: CANONICAL_MELDUNG.protokoll };
  let adresse: URL;
  try {
    adresse = new URL(mitSchema ? text : `https://${text}`);
  } catch {
    return { fehler: CANONICAL_MELDUNG.form };
  }
  const eigen = EIGENE_DOMAINS.includes(adresse.hostname.toLowerCase()) && !adresse.port && !adresse.username && !adresse.password;
  if (!eigen) {
    // Ohne Schema und ohne Punkt im ersten Teil war es ein Pfad ohne Schrägstrich, keine Domain.
    return !mitSchema && !text.split('/')[0].includes('.') ? { fehler: CANONICAL_MELDUNG.form } : { fehler: CANONICAL_MELDUNG.fremd };
  }
  return pfadPruefen(adresse.pathname);
}

/** Feldprüfung im Admin: leer oder erlaubt ist gültig, sonst die Meldung. */
export function canonicalPruefen(wert: unknown): true | string {
  const eintrag = canonicalLesen(wert);
  return eintrag && 'fehler' in eintrag ? eintrag.fehler : true;
}

/** Wert zum Speichern: leer wird `null`, eine erlaubte Adresse ihr Pfad, alles andere bleibt für die Prüfung stehen. */
export function canonicalZumSpeichern(wert: unknown): unknown {
  if (wert === null || wert === undefined) return wert;
  const eintrag = canonicalLesen(wert);
  if (eintrag === null) return null;
  return 'pfad' in eintrag ? eintrag.pfad : wert;
}

/** Die SEO-Angaben, die die Entscheidung braucht. */
export type CanonicalAngaben = Pick<SeoFields, 'canonical' | 'noindex'> | null | undefined;

/**
 * Hauptadresse einer Seite: der gültige Eintrag aus dem Admin, sonst `berechnet` (die Adresse, die die Seite
 * selbst kennt). Mit „Nicht in Suchmaschinen aufnehmen“ und bei einem Eintrag auf die eigene Adresse gilt
 * `berechnet`.
 */
export function kanonischeAdresse(seo: CanonicalAngaben, berechnet: string): string {
  if (!seo?.canonical || seo.noindex) return berechnet;
  const eintrag = canonicalLesen(seo.canonical);
  if (!eintrag || !('pfad' in eintrag)) return berechnet;
  return eintrag.pfad === ohneSchlussStrich(berechnet) ? berechnet : eintrag.pfad;
}

/** Meldet die Seite eine andere Adresse als Hauptadresse? Dann ist sie eine Zweitfassung und fehlt in der Sitemap. */
export function istZweitfassung(seo: CanonicalAngaben, berechnet: string): boolean {
  return kanonischeAdresse(seo, berechnet) !== berechnet;
}

/** Robots-Angabe zum Haken „Nicht in Suchmaschinen aufnehmen“. */
export const NOINDEX_AUS_ADMIN = { index: false, follow: true } as const;

/**
 * Canonical und Indexstatus aus den SEO-Angaben für `generateMetadata`: `alternates.canonical` nach
 * `kanonischeAdresse`, dazu noindex, wenn der Haken gesetzt ist. Ohne Haken bleibt `robots` weg, damit
 * die eigene Regel der Seite und das Layout (Vorschau: noindex) gelten.
 */
export function seoAdresse(seo: CanonicalAngaben, eigen: { canonical: string | null | undefined }): Pick<Metadata, 'alternates' | 'robots'> {
  const canonical = eigen.canonical ? kanonischeAdresse(seo, eigen.canonical) : undefined;
  return { alternates: { canonical }, ...(seo?.noindex ? { robots: { ...NOINDEX_AUS_ADMIN } } : {}) };
}

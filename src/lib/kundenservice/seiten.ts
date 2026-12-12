/*
 * Kundenservice (Mission „Portal und Sortiment“, M1-T02): der Hub /kundenservice und seine Unterseiten.
 * Eine Liste für Hub, Unternavigation, Sitemap und Tests. Rechtliches kommt nie von hier, sondern wortgleich
 * aus src/lib/rechtliches (D-04); hier stehen nur Titel, Kurzsätze und Beschreibungen.
 */

export const KUNDENSERVICE_PFAD = '/kundenservice';

/** Beschreibung der Übersicht für Suchmaschinen, höchstens 160 Zeichen. */
export const KUNDENSERVICE_BESCHREIBUNG =
  'Kundenservice von SCHLÜSSELMACHER24: Bestellung, Lieferung, Zahlung, Widerruf, Berechtigungsnachweis, Reklamation und Datenschutz verständlich erklärt.';

export interface KundenserviceSeite {
  slug: string;
  titel: string;
  /** Ein Satz für die Kachel im Hub. */
  kurz: string;
  /** Beschreibung für Suchmaschinen, höchstens 160 Zeichen. */
  beschreibung: string;
  /** Name eines Fach-Icons (src/components/visual/fach-icon.tsx). */
  icon: string;
}

export const KUNDENSERVICE_SEITEN: readonly KundenserviceSeite[] = [
  {
    slug: 'bestellung-und-lieferung',
    titel: 'Bestellung und Lieferung',
    kurz: 'Kaufen, anfragen oder Termin buchen, Versandarten und Abholung',
    beschreibung:
      'So bestellen Sie bei SCHLÜSSELMACHER24: Kauf im Shop, Anfrage mit Angebot oder Termin, dazu Versandarten, Liefergebiet und Abholung in Wetzlar.',
    icon: 'lieferung',
  },
  {
    slug: 'zahlung',
    titel: 'Zahlung und Anzahlung',
    kurz: 'Zahlungsarten, Endpreise und die Anzahlung bei Terminen',
    beschreibung:
      'Zahlungsarten, Endpreise mit Umsatzsteuer, Versandkosten und die Anzahlung bei Terminen für Autoschlüssel: alles zur Zahlung bei SCHLÜSSELMACHER24.',
    icon: 'zahlung',
  },
  {
    slug: 'widerruf-und-ruecksendung',
    titel: 'Widerruf und Rücksendung',
    kurz: 'Wann Sie widerrufen können und wie die Rücksendung läuft',
    beschreibung:
      'Widerruf online erklären, Rücksendung vorbereiten und verstehen, warum Schlüssel nach Code oder Vorlage als Anfertigung gelten: der Weg im Überblick.',
    icon: 'rueckgabe',
  },
  {
    slug: 'berechtigungsnachweis',
    titel: 'Berechtigungsnachweis',
    kurz: 'Sicherungskarte, Fahrzeugschein oder Ersatznachweis: was wir wann brauchen',
    beschreibung:
      'Welche Nachweise wir für Schlüssel, Autoschlüssel und Arbeiten vor Ort brauchen: Sicherungskarte, Fahrzeugschein, Vollmacht oder Ersatznachweis.',
    icon: 'nachweis',
  },
  {
    slug: 'reklamation-und-maengel',
    titel: 'Reklamation und Mängel',
    kurz: 'Was Sie bei einem Mangel tun und welche Angaben uns helfen',
    beschreibung:
      'Ein Schlüssel schließt nicht, ein Teil ist beschädigt? So melden Sie einen Mangel bei SCHLÜSSELMACHER24, mit den Angaben, die die Prüfung beschleunigen.',
    icon: 'pruefung',
  },
  {
    slug: 'unterlagen-und-datenschutz',
    titel: 'Unterlagen und Datenschutz',
    kurz: 'Was mit Fotos, Fahrzeugschein und Sicherungskarte geschieht',
    beschreibung:
      'Fotos, Fahrzeugschein und Sicherungskarte hochladen: wofür wir die Unterlagen brauchen, wer sie sieht und wo die Datenschutzerklärung alles regelt.',
    icon: 'datenschutz',
  },
  {
    slug: 'haeufige-fragen',
    titel: 'Häufige Fragen',
    kurz: 'Kurze Antworten zu Bestellung, Nachweis, Lieferung und Termin',
    beschreibung:
      'Antworten auf häufige Fragen zu Schlüssel nach Code, Schlüssel nach Vorlage, Terminen für Autoschlüssel, Lieferung, Zahlung und Nachweis.',
    icon: 'beratung-telefon',
  },
  {
    slug: 'formulare-und-anfragen',
    titel: 'Formulare und Anfragewege',
    kurz: 'Jeder Anfrageweg mit Ablauf und den Unterlagen, die Sie brauchen',
    beschreibung:
      'Alle Anfragewege von SCHLÜSSELMACHER24 auf einen Blick: Autoschlüssel, Schlüssel nach Vorlage, Schließanlage, Zutritt, Sicherheitstechnik und Kontakt.',
    icon: 'service-und-termin',
  },
];

/** Adresse einer Unterseite. */
export function kundenservicePfad(slug: string): string {
  return `${KUNDENSERVICE_PFAD}/${slug}`;
}

/** Unterseite zum Slug; wirft, wenn es sie nicht gibt (Programmierfehler, kein Laufzeitfall). */
export function kundenserviceSeite(slug: string): KundenserviceSeite {
  const seite = KUNDENSERVICE_SEITEN.find((s) => s.slug === slug);
  if (!seite) throw new Error(`Unbekannte Kundenservice-Seite: ${slug}`);
  return seite;
}

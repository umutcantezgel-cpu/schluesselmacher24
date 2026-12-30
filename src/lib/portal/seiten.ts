/*
 * Informationsportal (Mission „Portal und Sortiment“, M1-T03): der Hub /informationsportal mit Lexikon, Normen und
 * Regeln und „Selbst gemacht“. Ratgeber und Anleitungen bleiben unter ihren Adressen (/ratgeber, /tutorials) und
 * werden hier nur verlinkt (D-01, keine Umzüge, keine doppelten Seiten).
 */

export const PORTAL_PFAD = '/informationsportal';

/** Beschreibung der Übersicht für Suchmaschinen, höchstens 160 Zeichen. */
export const PORTAL_BESCHREIBUNG =
  'Informationsportal von SCHLÜSSELMACHER24: Ratgeber, Anleitungen, Lexikon der Schließtechnik, Normen und Regeln, Dokumente zum Ausdrucken.';

export interface PortalBereich {
  /** Kennung; bei eigenen Unterseiten zugleich der Slug unter /informationsportal. */
  id: string;
  titel: string;
  /** Ein Satz für die Kachel. */
  kurz: string;
  href: string;
  /** Name eines Fach-Icons (src/components/visual/fach-icon.tsx). */
  icon: string;
  /** Eigene Unterseite unter /informationsportal (sonst eine vorhandene Rubrik). */
  eigen: boolean;
  /** Beschreibung für Suchmaschinen, nur bei eigenen Unterseiten, höchstens 160 Zeichen. */
  beschreibung?: string;
  /** Vorübergehende Seite: „noindex“ und nicht in der Sitemap, im Portal aber verlinkt. */
  ohneIndex?: boolean;
}

export const PORTAL_BEREICHE: readonly PortalBereich[] = [
  {
    id: 'ratgeber',
    titel: 'Ratgeber',
    kurz: 'Hintergrund zu Schlüsselverlust, Schließanlagen, Einbruchschutz und Technik',
    href: '/ratgeber',
    icon: 'technische-beratung',
    eigen: false,
  },
  {
    id: 'anleitungen',
    titel: 'Anleitungen',
    kurz: 'Schritt für Schritt: messen, fotografieren, einschicken, Funktionen verstehen',
    href: '/tutorials',
    icon: 'zylinder-mass',
    eigen: false,
  },
  {
    id: 'lexikon',
    titel: 'Lexikon',
    kurz: 'Fachbegriffe der Schließtechnik von A bis Z, kurz erklärt',
    href: '/informationsportal/lexikon',
    icon: 'profilzylinder',
    eigen: true,
    beschreibung:
      'Lexikon der Schließtechnik: Profilzylinder, Sicherungskarte, Panikfunktion, Transponder und weitere Fachbegriffe von A bis Z verständlich erklärt.',
  },
  {
    id: 'normen',
    titel: 'Normen und Regeln',
    kurz: 'Welche Normen für Zylinder, Schlösser, Fluchttüren und Beschläge gelten',
    href: '/informationsportal/normen',
    icon: 'sicherheitscheck',
    eigen: true,
    beschreibung:
      'Normen und Regeln rund um Schließzylinder, Schlösser, Fluchttüren, Beschläge und Einbruchschutz: was sie regeln und was sie für Sie bedeuten.',
  },
  {
    id: 'selbst-gemacht',
    titel: 'Selbst gemacht',
    kurz: 'Was Sie selbst erledigen können und wann eine Fachkraft nötig ist',
    href: '/informationsportal/selbst-gemacht',
    icon: 'reparatur-austausch',
    eigen: true,
    beschreibung:
      'Profilzylinder messen und wechseln, Schlüssel fotografieren und einschicken, Code finden: was Sie selbst erledigen können und wann wir helfen.',
  },
  {
    id: 'schluesselarten-erkennen',
    titel: 'Schlüsselarten erkennen',
    kurz: 'Ein kleines Spiel am Schlüsselbrett: fünf Schlüssel, Schlösser und Leser erkennen',
    href: '/informationsportal/schluesselarten-erkennen',
    icon: 'schluessel-kopieren',
    eigen: true,
    beschreibung:
      'Buntbart, Profilzylinder oder Wendeschlüssel: Erkennen Sie im Spiel am Schlüsselbrett fünf Gegenstände und lesen Sie, woran man jeden erkennt.',
  },
  {
    id: 'technik-zum-anfassen',
    titel: 'Technik zum Anfassen',
    kurz: 'Bewegte Modelle: ein Schloss von innen, ein zerlegter Autoschlüssel, Türen und eine Fräse',
    href: '/informationsportal/technik-zum-anfassen',
    icon: 'werkstatt',
    eigen: true,
    beschreibung:
      'Bewegte Modelle zum Ausprobieren: ein Schloss von innen, ein zerlegter Autoschlüssel, die Türen einer Schließanlage und eine Schlüsselfräse.',
    ohneIndex: true,
  },
  {
    id: 'dokumente',
    titel: 'Dokumente zum Ausdrucken',
    kurz: 'Anleitungen und Prüflisten als PDF, zum Ausdrucken und Abhaken',
    href: '/informationsportal/dokumente',
    icon: 'pruefung',
    eigen: true,
    beschreibung:
      'Anleitungen und Prüflisten als PDF zum Ausdrucken: Zylinder messen, Schlüssel fotografieren und einschicken, Prüflisten für Schulen, Praxen und Hotels.',
  },
];

/** Bereich zur Kennung; wirft, wenn es ihn nicht gibt (Programmierfehler, kein Laufzeitfall). */
export function portalBereich(id: string): PortalBereich {
  const bereich = PORTAL_BEREICHE.find((b) => b.id === id);
  if (!bereich) throw new Error(`Unbekannter Bereich im Informationsportal: ${id}`);
  return bereich;
}

import type { AreaKey, ProcessKind, Rubrik, RubrikNavigation } from '@/lib/types';

/* ==========================================================================
   Navigation
   Die neun Hauptbereiche aus dem Leitfaden. Autoschlüssel steht bewusst
   an erster Stelle und ist der einzige Bereich mit eigener Themenwelt.
   ========================================================================== */

export interface NavLink {
  href: string;
  label: string;
  description?: string;
}

export interface NavColumn {
  title: string;
  links: NavLink[];
}

export interface NavArea {
  key: AreaKey;
  label: string;
  /** Kurze Bezeichnung für die Leiste am Desktop; sonst gilt `label`. */
  navLabel?: string;
  href: string;
  /** Kurzbeschreibung für Einstiegskacheln. */
  summary: string;
  /** Welcher Kundenprozess in diesem Bereich führt. */
  process: ProcessKind;
  columns: NavColumn[];
  /** Hervorgehobener nächster Schritt im Menü. */
  highlight?: NavLink;
}

export const NAV_AREAS: NavArea[] = [
  {
    key: 'autoschluessel',
    label: 'Autoschlüssel',
    href: '/autoschluessel',
    summary: 'Nachmachen, programmieren, reparieren, mit festem Termin.',
    process: 'termin-mit-anzahlung',
    highlight: {
      href: '/autoschluessel/anfrage',
      label: 'Termin anfragen',
      description: 'Fahrzeug auswählen: geführter Ablauf mit Preisangabe, Anzahlung und Termin',
    },
    // Höchstens zwei Spalten mit je vier Verweisen (MENUE_GRENZE, FA-26-02). „Marken und Modelle“
    // steht als Rubrik „Autoschlüssel-Finder“ darüber; „Schlüsselbart fräsen“ steht auf der Bereichsseite.
    columns: [
      {
        title: 'Leistungen',
        links: [
          { href: '/autoschluessel/nachmachen', label: 'Autoschlüssel nachmachen', description: 'Zweit- und Ersatzschlüssel' },
          { href: '/autoschluessel/programmieren', label: 'Programmieren und anlernen', description: 'Transponder, Funk, Smart Key' },
          { href: '/autoschluessel/kopieren', label: 'Autoschlüssel kopieren', description: 'Mechanische Kopie nach Vorlage' },
          { href: '/autoschluessel/fahrzeugoeffnung', label: 'Fahrzeugöffnung', description: 'Zerstörungsfrei öffnen' },
        ],
      },
      {
        // Der Titel trägt beide Arten von Verweisen: zwei Schlüsselarten und zwei Fragen (FA-QA-04A, Nachbesserung).
        title: 'Schlüsselarten und Hilfe',
        links: [
          { href: '/autoschluessel/funkschluessel', label: 'Funkschlüssel', description: 'Fernbedienung, Tasten, Ersatz' },
          { href: '/autoschluessel/smart-key', label: 'Smart Key und Keyless', description: 'Schlüsselloser Zugang und Start' },
          { href: '/autoschluessel/schluesselverlust', label: 'Schlüssel verloren?', description: 'Ersatz und die richtige Reihenfolge' },
          {
            href: '/autoschluessel/fahrzeug-nicht-gefunden',
            label: 'Fahrzeug nicht gefunden?',
            description: 'Anfrage mit Fahrzeugschein und Fotos',
          },
        ],
      },
    ],
  },
  {
    key: 'schluessel-nach-vorlage',
    label: 'Schlüssel nach Vorlage',
    navLabel: 'Nach Vorlage',
    href: '/schluessel-nach-vorlage',
    summary: 'Per Foto anfragen oder einschicken. Wir prüfen Machbarkeit und Preis.',
    process: 'gefuehrte-anfrage',
    highlight: {
      href: '/schluessel-nach-vorlage/anfrage',
      label: 'Schlüssel prüfen lassen',
      description: 'Drei Fotos hochladen, das Original bleibt zunächst bei Ihnen',
    },
    columns: [
      {
        title: 'Ablauf',
        links: [
          { href: '/schluessel-nach-vorlage', label: 'So funktioniert es', description: 'Von der Anfrage bis zum Schlüssel' },
          { href: '/schluessel-nach-vorlage/anfrage', label: 'Schlüssel prüfen lassen', description: 'Acht Schritte, mobil bedienbar' },
          { href: '/schluessel-einschicken', label: 'Schlüssel einschicken', description: 'Original einsenden, mit Begleitschein' },
          { href: '/ratgeber/schluesselcode-finden', label: 'Code statt Foto?', description: 'Wann der Code schneller ist' },
        ],
      },
    ],
  },
  {
    key: 'schluessel-nach-code',
    label: 'Schlüssel nach Code',
    navLabel: 'Nach Code',
    href: '/schluessel-nach-code',
    summary: 'Schlüssel nach dem aufgedruckten Code. Ohne Einsendung des Originals.',
    process: 'direktkauf',
    highlight: {
      href: '/schluessel-nach-code#codelinien',
      label: 'Schlüssel nach Code',
      description: 'Code nennen, wir fertigen danach',
    },
    // „Schlüssel nach Code“ steht als gleichnamige Rubrik darüber (FA-QA-04A).
    columns: [
      {
        title: 'Shop',
        links: [
          { href: '/shop', label: 'Alle Shop-Kategorien', description: 'Was Sie bestellen und was Sie anfragen können' },
          { href: '/ratgeber/schluesselcode-finden', label: 'Wo finde ich den Code?', description: 'Typische Fundstellen' },
          { href: '/rechtliches/versand-und-zahlung', label: 'Versand und Zahlung', description: 'Versandarten und Fristen' },
        ],
      },
    ],
  },
  {
    key: 'gleichschliessende-zylinder',
    label: 'Gleichschließende Zylinder (Sperrschließung)',
    navLabel: 'Zylinder',
    href: '/gleichschliessende-zylinder',
    summary: 'Mehrere Türen, ein Schlüssel: direkt konfigurierbar.',
    process: 'direktkauf',
    highlight: {
      href: '/gleichschliessende-zylinder/konfigurator',
      label: 'Zylinder zusammenstellen',
      description: 'Bauform, Maße, Funktion, Schlüsselanzahl',
    },
    columns: [
      {
        title: 'Konfiguration',
        links: [
          { href: '/gleichschliessende-zylinder', label: 'Was ist eine Gleichschließung?', description: 'Einfach erklärt' },
          { href: '/gleichschliessende-zylinder/konfigurator', label: 'Zum Konfigurator', description: 'Direkt bestellbar' },
          { href: '/ratgeber/zylinder-richtig-ausmessen', label: 'Zylinder richtig messen', description: 'Maß A und Maß B' },
          { href: '/gleichschliessende-zylinder#nachbestellen', label: 'Schlüssel nachbestellen', description: 'Mit Sicherungskarte' },
        ],
      },
    ],
  },
  {
    key: 'schliessanlagen',
    label: 'Schließanlagen',
    href: '/schliessanlagen',
    summary: 'Von der Gleichschließung bis zur Generalhauptschlüsselanlage.',
    process: 'projektkonfigurator',
    highlight: {
      href: '/schliessanlagen/konfigurator',
      label: 'Schließanlage konfigurieren',
      description: 'Strukturierte Planung in zehn Blöcken',
    },
    columns: [
      {
        title: 'Systeme',
        links: [
          { href: '/schliessanlagen#systeme', label: 'Systeme im Vergleich', description: 'Gleichschließung, Z, HS, GHS' },
          { href: '/schliessanlagen/konfigurator', label: 'Projektkonfigurator', description: 'Für Haus, Betrieb und Verwaltung' },
          { href: '/ratgeber/welche-schliessanlage-passt', label: 'Welche Anlage passt?', description: 'Entscheidungshilfe' },
          { href: '/schliessanlagen#nachbestellen', label: 'Schlüssel nachbestellen', description: 'Mit Sicherungskarte' },
        ],
      },
    ],
  },
  {
    key: 'elektronische-zutrittsloesungen',
    label: 'Elektronische Zutrittslösungen',
    navLabel: 'Zutritt',
    href: '/elektronische-zutrittsloesungen',
    summary: 'Karte, Transponder, PIN, App und digitale Zylinder.',
    process: 'projektkonfigurator',
    highlight: {
      href: '/elektronische-zutrittsloesungen/konfigurator',
      label: 'Bedarf erfassen',
      description: 'Türen, Nutzer, Medien, Berechtigungen',
    },
    columns: [
      {
        title: 'Lösungen',
        links: [
          { href: '/elektronische-zutrittsloesungen', label: 'Überblick', description: 'Was elektronisch möglich ist' },
          { href: '/elektronische-zutrittsloesungen/konfigurator', label: 'Zutrittskonfigurator', description: 'Neun Fragen zu Ihrem Objekt' },
          { href: '/ratgeber/mechanisch-oder-elektronisch', label: 'Mechanisch oder elektronisch?', description: 'Entscheidungshilfe' },
        ],
      },
    ],
  },
  {
    key: 'tuer-und-schliesstechnik',
    label: 'Tür- und Schließtechnik',
    href: '/tuer-und-schliesstechnik',
    summary: 'Zylinder, Schlösser, Beschläge und Türtechnik.',
    process: 'gefuehrte-anfrage',
    // MENUE_GRENZE gilt für alle Bereiche (FA-26-02). „Türzusatzschlösser“ und „Montage und Anpassung“
    // stehen mit allen Leistungen auf der Bereichsseite (Leistungsliste aus service-pages).
    columns: [
      {
        title: 'Schließtechnik',
        links: [
          { href: '/tuer-und-schliesstechnik/profilzylinder-und-spezialzylinder', label: 'Profil- und Spezialzylinder' },
          { href: '/tuer-und-schliesstechnik/einsteckschloesser', label: 'Einsteckschlösser' },
          { href: '/tuer-und-schliesstechnik/mehrfachverriegelungen', label: 'Mehrfachverriegelungen' },
          { href: '/tuer-und-schliesstechnik/schutzbeschlaege', label: 'Schutzbeschläge' },
        ],
      },
      {
        title: 'Türtechnik und Service',
        links: [
          { href: '/tuer-und-schliesstechnik/tuerschliesser', label: 'Türschließer' },
          { href: '/tuer-und-schliesstechnik/panik-und-fluchttuertechnik', label: 'Panik- und Fluchttürtechnik' },
          { href: '/tuer-und-schliesstechnik/reparatur-und-austausch', label: 'Reparatur und Austausch' },
          { href: '/tuer-und-schliesstechnik/technische-beratung', label: 'Technische Beratung' },
        ],
      },
    ],
  },
  {
    key: 'sicherheitstechnik',
    label: 'Sicherheitstechnik',
    href: '/sicherheitstechnik',
    summary: 'Einbruchschutz, Überwachung und Alarmierung.',
    process: 'gefuehrte-anfrage',
    highlight: {
      href: '/sicherheitstechnik/sicherheitscheck',
      label: 'Sicherheitscheck starten',
      description: 'Geführte Bestandsaufnahme Ihres Objekts',
    },
    columns: [
      {
        title: 'Bereiche',
        links: [
          { href: '/sicherheitstechnik/videoueberwachung', label: 'Videoüberwachung' },
          { href: '/sicherheitstechnik/alarmtechnik', label: 'Alarmtechnik' },
          { href: '/sicherheitstechnik/aussenhautsicherung', label: 'Sicherung der Außenhaut' },
          { href: '/sicherheitstechnik/mechanischer-schutz', label: 'Mechanischer Schutz' },
        ],
      },
      {
        title: 'Weiteres',
        links: [
          { href: '/sicherheitstechnik/smarte-funktionen', label: 'Smart-Home-Sicherheitsfunktionen' },
          { href: '/sicherheitstechnik/panik-und-alarmtaster', label: 'Panik- und Alarmtaster' },
          { href: '/sicherheitstechnik/kombinierte-konzepte', label: 'Kombinierte Konzepte' },
          { href: '/ratgeber/einbruchschutz-wo-anfangen', label: 'Wo sinnvoll anfangen?' },
        ],
      },
    ],
  },
  {
    key: 'service-und-termin',
    label: 'Service und Termin',
    href: '/service-und-termin',
    summary: 'Anfrage, Terminstatus, Kontakt und Vor-Ort-Leistungen.',
    process: 'gefuehrte-anfrage',
    columns: [
      {
        title: 'Service',
        links: [
          { href: '/service-und-termin/anfrage', label: 'Anfrage zu einer Leistung', description: 'Fachbereich wählen und anfragen' },
          { href: '/service-und-termin/terminstatus', label: 'Terminstatus', description: 'Stand Ihres Auftrags' },
          { href: '/service-und-termin/vor-ort', label: 'Service vor Ort nach Termin', description: 'Was wir beim Kunden erledigen' },
          { href: '/service-und-termin/kontakt', label: 'Kontakt', description: 'Erreichbarkeit und Anfahrt' },
        ],
      },
    ],
  },
];

/* ==========================================================================
   Hauptnavigation nach G-08, aus den Rubriken (G-11, E4-OPUS-03)
   Fünf Gruppen: Autoschlüssel · Schlüssel nach Code · Sperrschließungen ·
   Schließanlagen · Mehr. Die Einträge jeder Gruppe sind ihre Rubriken mit
   Status „live“; die Spalten des bisherigen Bereichs hängen darunter, damit
   kein Link des Bestands verloren geht.
   ========================================================================== */

export interface NavRubrik {
  id: string;
  href: string;
  label: string;
  /** Laienerklärung (G-09), etwa „ein Schlüssel für alle Türen“. */
  zusatz?: string;
  icon: string;
  bereich: AreaKey;
  /** Zwischenzeile, unter der die Rubrik in ihrer Gruppe steht, etwa „Weitere Fahrzeuge“. */
  abschnitt?: string;
}

export interface NavGruppe {
  key: RubrikNavigation;
  /** Bezeichnung nach G-08 (Menükopf, Schublade). */
  label: string;
  /** Kurze Bezeichnung für die Leiste am Desktop. */
  kurz: string;
  /** Seite der Gruppe; „Mehr“ hat keine. */
  href?: string;
  /** Laienerklärung der Gruppe (G-09), aus ihrer ersten Rubrik. */
  zusatz?: string;
  zusammenfassung?: string;
  bereich: AreaKey;
  rubriken: NavRubrik[];
  /** Spalten des bisherigen Bereichs (Leistungen, Marken …). */
  spalten: NavColumn[];
  /** Nächster Schritt des Bereichs (Menü). */
  hinweis?: NavLink;
  /** Weitere Seiten ohne Rubrik (nur „Mehr“). */
  weitere: NavLink[];
  /**
   * Seite des Bereichs, unter der die Gruppe auch ohne eigenen Menüeintrag als aktiv gilt: bei
   * „Mehr“ Service und Termin mit Terminstatus und Anfrage (seit FA-QA-04A nicht mehr unter „Außerdem“).
   */
  bereichHref?: string;
}

/** Weitere Seiten unter „Mehr“ (G-08). „Über uns“ folgt mit seiner Seite (E8-AUTOR-02). */
export const MEHR_LINKS: NavLink[] = [
  { href: '/shop', label: 'Shop', description: 'Alle Kategorien im Überblick' },
  { href: '/partner-werden', label: 'Partner werden', description: 'Für Autoschlüssel-Fachbetriebe aus ganz Deutschland' },
  { href: '/ratgeber', label: 'Ratgeber und Anleitungen' },
  // Kundenservice (M1-T04): vierter Verweis unter „Außerdem“, mehr erlaubt MENUE_GRENZE nicht.
  { href: '/kundenservice', label: 'Kundenservice', description: 'Bestellung, Zahlung, Widerruf und Nachweise' },
  { href: '/service-und-termin/kontakt', label: 'Kontakt' },
];

/* ==========================================================================
   Shop im Menü (A-110, Shop-Umbau): die sichtbaren Hauptkategorien mit ihrer Zahl, so wie /shop sie zeigt.
   Die Daten liest das Layout; hier stehen nur Form und Regel. Fehlen Kategorien, entfällt der Block.
   ========================================================================== */

/** Adresse der Shop-Übersicht; Ziel von „Shop“ im Kopf und von „Alle Kategorien“ im Menü. */
export const SHOP_HREF = '/shop';

/**
 * Eine Hauptkategorie im Menü: Name, Ziel und Zahl der Produkte (wie auf /shop). `anzahl` ist `null`, wo
 * keine Produktzahl gilt (Konfigurator, Anfragen ohne Liste der Gehäuse und Ersatzteile); dort steht keine Zahl.
 * Die Zahl steht nur bei mehr als null Produkten, so wie /shop sie zeigt (A-110, Korrektur zu „(0)“).
 */
export interface ShopMenuePunkt {
  key: string;
  label: string;
  href: string;
  anzahl: number | null;
}

/** Der Block „Shop“ im Menü: die Kategorien und der Verweis auf die Übersicht. */
export interface ShopMenue {
  kategorien: ShopMenuePunkt[];
  alle: NavLink;
}

/** Block „Shop“ aus den sichtbaren Kategorien; ohne Kategorien gibt es keinen Block (kein Ersatz). */
export function shopMenue(punkte: readonly ShopMenuePunkt[]): ShopMenue | null {
  if (punkte.length === 0) return null;
  return { kategorien: punkte.map((punkt) => ({ ...punkt })), alle: { href: SHOP_HREF, label: 'Alle Kategorien' } };
}

/**
 * Obergrenze des Menüs je Gruppe der Kopfzeile (FA-26-02, „keine überladene Navigation“):
 * höchstens zwei Spalten mit je höchstens vier Verweisen, dazu der hervorgehobene nächste Schritt
 * und die Rubriken aus den Daten. „Außerdem“ unter „Mehr“ zählt als eine Spalte. Was hier keinen
 * Platz hat, steht auf der Seite des Bereichs.
 */
export const MENUE_GRENZE = { spalten: 2, verweiseJeSpalte: 4 } as const;

/** Zwischenzeile der Fahrzeugklassen in der Gruppe „Autoschlüssel“ (FA-03, A-052). */
export const WEITERE_FAHRZEUGE = 'Weitere Fahrzeuge';

/** Rubriken, die in ihrer Gruppe unter einer Zwischenzeile stehen; alle übrigen stehen darüber. */
const RUBRIK_ABSCHNITT: Readonly<Record<string, string>> = {
  'roller-und-kleinstfahrzeuge': WEITERE_FAHRZEUGE,
  'e-scooter': WEITERE_FAHRZEUGE,
  seniorenmobile: WEITERE_FAHRZEUGE,
  fahrradschluessel: WEITERE_FAHRZEUGE,
};

/**
 * Die Rubriken einer Gruppe in Abschnitten: zuerst die ohne Zwischenzeile, dann je Zwischenzeile in
 * der Reihenfolge, in der sie zuerst vorkommt. Innerhalb eines Abschnitts bleibt die Reihenfolge.
 */
export function rubrikAbschnitte(rubriken: readonly NavRubrik[]): Array<{ titel?: string; rubriken: NavRubrik[] }> {
  const abschnitte: Array<{ titel?: string; rubriken: NavRubrik[] }> = [{ rubriken: rubriken.filter((r) => !r.abschnitt) }];
  for (const r of rubriken) {
    if (!r.abschnitt) continue;
    const vorhanden = abschnitte.find((a) => a.titel === r.abschnitt);
    if (vorhanden) vorhanden.rubriken.push(r);
    else abschnitte.push({ titel: r.abschnitt, rubriken: [r] });
  }
  return abschnitte.filter((a) => a.rubriken.length > 0);
}

const GRUPPEN_AUFBAU: ReadonlyArray<{
  key: RubrikNavigation;
  label: string;
  kurz: string;
  href?: string;
  bereich: AreaKey;
}> = [
  { key: 'autoschluessel', label: 'Autoschlüssel', kurz: 'Autoschlüssel', href: '/autoschluessel', bereich: 'autoschluessel' },
  { key: 'code', label: 'Schlüssel nach Code', kurz: 'Nach Code', href: '/schluessel-nach-code', bereich: 'schluessel-nach-code' },
  {
    key: 'sperrschliessung',
    label: 'Sperrschließungen',
    kurz: 'Sperrschließungen',
    href: '/gleichschliessende-zylinder',
    bereich: 'gleichschliessende-zylinder',
  },
  { key: 'schliessanlagen', label: 'Schließanlagen', kurz: 'Schließanlagen', href: '/schliessanlagen', bereich: 'schliessanlagen' },
  { key: 'mehr', label: 'Mehr', kurz: 'Mehr', bereich: 'service-und-termin' },
];

/* ==========================================================================
   Kaufwege im Menü (A-119, V-01): BKS PZ 88 und der Schließplan stehen in der Gruppe „Sperrschließungen“
   nur, wenn sie gerade als Kaufkarte erscheinen. Die Bedingungen prüft `menueKaufwege()` im Kaufabschnitt
   (src/components/shop/zylinder-kauf-abschnitt.tsx); das Layout reicht das Ergebnis hierher. Ohne Angabe
   bleibt das Menü wie bisher (kein Versprechen ohne Kaufkarte, R4).
   ========================================================================== */

/** Welche Kaufwege das Menü zeigen darf; beide aus denselben Bedingungen wie ihre Kaufkarten. */
export interface MenueKaufwege {
  /** BKS PZ 88 mit freigegebenen Preisen bei sichtbarer Zylinder-Kategorie. */
  bks: boolean;
  /** Schließplan mit Preis in den Warenkorb (bestellbare Bauform, keine Hersteller im Katalog). */
  schliessplan: boolean;
  /** ABUS Magtec.1500 mit freigegebenen Preisen (A-121); fehlt die Angabe, steht es nicht im Menü. */
  magtec?: boolean;
}

/** Systemseite ABUS Magtec.1500 mit Einzelschließung und gleichschließender Gruppe. */
export const ABUS_MAGTEC_HREF = '/abus-magtec';

/** Systemseite BKS PZ 88 mit Einzel- und Sperrschließung. */
export const BKS_PZ88_HREF = '/bks-pz-88';
/** Planer „Schließplan selbst anlegen“; der Kaufabschnitt übernimmt die Adresse als `SCHLIESSPLAN_PFAD`. */
export const SCHLIESSPLAN_HREF = '/schliessanlagen/konfigurator/schliessplan';

/** Spalte „Direkt bestellen“ der Gruppe „Sperrschließungen“; ohne freien Kaufweg keine Spalte. */
export function kaufSpalte(kauf: MenueKaufwege | undefined): NavColumn | null {
  if (!kauf) return null;
  const links: NavLink[] = [
    ...(kauf.bks ? [{ href: BKS_PZ88_HREF, label: 'BKS PZ 88', description: 'Einzel- oder Sperrschließung' }] : []),
    ...(kauf.magtec ? [{ href: ABUS_MAGTEC_HREF, label: 'ABUS Magtec.1500', description: 'Einzeln oder gleichschließend' }] : []),
    ...(kauf.schliessplan ? [{ href: SCHLIESSPLAN_HREF, label: 'Schließplan selbst anlegen', description: 'Türen und Schlüssel anlegen' }] : []),
  ];
  return links.length > 0 ? { title: 'Direkt bestellen', links } : null;
}

/**
 * Spalten einer Gruppe: die des Bereichs (dieselbe Liste wie in NAV_AREAS), bei „Sperrschließungen“ dazu die
 * Kaufwege als neue Liste, solange MENUE_GRENZE Platz lässt. NAV_AREAS bleibt unverändert.
 */
function gruppenSpalten(key: RubrikNavigation, spalten: NavColumn[], kauf: MenueKaufwege | undefined): NavColumn[] {
  const zusatz = key === 'sperrschliessung' ? kaufSpalte(kauf) : null;
  return zusatz && spalten.length < MENUE_GRENZE.spalten ? [...spalten, zusatz] : spalten;
}

/**
 * Die fünf Gruppen der Hauptnavigation mit ihren Rubriken (nur „live“, in der Reihenfolge der
 * Daten). Rubriken mit Status „später“ oder „aus“ erscheinen nicht: keine Sackgasse. `kauf` nennt die
 * Kaufwege, die gerade bestellbar sind (A-119); ohne Angabe stehen keine im Menü.
 */
export function navigationsGruppen(rubriken: readonly Rubrik[], kauf?: MenueKaufwege): NavGruppe[] {
  const live = rubriken.filter((r) => r.status === 'live').sort((a, b) => a.reihenfolge - b.reihenfolge);
  return GRUPPEN_AUFBAU.map((aufbau) => {
    const eigene = live.filter((r) => r.navigation === aufbau.key);
    const bereich = aufbau.key === 'mehr' ? undefined : areaByKey(aufbau.bereich);
    return {
      ...aufbau,
      zusatz: aufbau.key === 'mehr' ? undefined : eigene.find((r) => r.ziel === aufbau.href)?.zusatz || undefined,
      zusammenfassung: bereich?.summary,
      rubriken: eigene.map((r) => ({
        id: r.id,
        href: r.ziel,
        label: r.name,
        zusatz: r.zusatz || undefined,
        icon: r.icon,
        bereich: r.bereich,
        ...(RUBRIK_ABSCHNITT[r.id] ? { abschnitt: RUBRIK_ABSCHNITT[r.id] } : {}),
      })),
      spalten: gruppenSpalten(aufbau.key, bereich?.columns ?? [], kauf),
      hinweis: bereich?.highlight,
      // Steht eine Seite schon als Rubrik in der Gruppe (seit B28-SHOP-01 der Onlineshop), nicht ein zweites Mal.
      weitere: aufbau.key === 'mehr' ? MEHR_LINKS.filter((link) => !eigene.some((r) => r.ziel === link.href)) : [],
      bereichHref: areaByKey(aufbau.bereich)?.href,
    };
  });
}

/** Widerrufsbutton (Pflicht seit 19.06.2026): führt zum Formular für den Online-Widerruf. */
export const WIDERRUF_ERKLAEREN_HREF = '/rechtliches/widerruf/erklaeren';

export const WIDERRUF_BUTTON: NavLink = { href: WIDERRUF_ERKLAEREN_HREF, label: 'Vertrag widerrufen' };

/** Link zum Widerrufsformular, auf Wunsch mit vorbelegter Vorgangsnummer (etwa von der Bestellseite). */
export function widerrufErklaerenHref(vorgangsnummer?: string): string {
  const nummer = vorgangsnummer?.trim();
  return nummer ? `${WIDERRUF_ERKLAEREN_HREF}?nummer=${encodeURIComponent(nummer)}` : WIDERRUF_ERKLAEREN_HREF;
}

export const FOOTER_LEGAL: NavLink[] = [
  { href: '/rechtliches/impressum', label: 'Impressum' },
  { href: '/rechtliches/datenschutz', label: 'Datenschutz' },
  { href: '/rechtliches/widerruf', label: 'Widerruf und Rückgabe' },
  WIDERRUF_BUTTON,
  { href: '/rechtliches/versand-und-zahlung', label: 'Zahlung und Versand' },
  { href: '/rechtliches/agb', label: 'AGB' },
  { href: '/rechtliches/cookie-einstellungen', label: 'Cookie-Einstellungen' },
];

export const FOOTER_CONTENT: NavLink[] = [
  // Informationsportal und Kundenservice (M1-T04): die beiden Übersichten der Mission „Portal und Sortiment“.
  { href: '/informationsportal', label: 'Informationsportal' },
  { href: '/kundenservice', label: 'Kundenservice' },
  // Branchen (M4): Übersicht mit Pflichten, Lösungen und Prüfliste je Branche.
  { href: '/branchen', label: 'Branchen' },
  { href: '/ratgeber', label: 'Ratgeber' },
  // Rubrik „Tutorials“ (FA-21, FA-INHALT-01): von jeder Seite aus erreichbar; erst mit diesem Eintrag nimmt
  // die Sitemap die Rubrik auf (`tutorialsVerlinkt`). Im Menü „Mehr“ führt „Ratgeber und Anleitungen“ auf die
  // Ratgeber-Übersicht, die auf die Tutorials verweist: „Außerdem“ bleibt bei vier Verweisen (MENUE_GRENZE).
  { href: '/tutorials', label: 'Tutorials' },
  { href: '/standorte', label: 'Einsatzgebiete' },
  { href: '/service-und-termin/terminstatus', label: 'Terminstatus' },
  { href: '/service-und-termin/kontakt', label: 'Kontakt' },
];

/** Beschriftung der vier Kundenprozesse, überall gleich benannt. */
export const PROCESS_LABELS: Record<ProcessKind, { label: string; hint: string }> = {
  direktkauf: {
    label: 'Direkt kaufen',
    hint: 'Sie wählen aus, bezahlen und erhalten eine Bestellbestätigung.',
  },
  'gefuehrte-anfrage': {
    label: 'Geführte Anfrage',
    hint: 'Wir prüfen Ihren Fall und melden uns mit Machbarkeit und Preis.',
  },
  projektkonfigurator: {
    label: 'Projektkonfigurator',
    hint: 'Sie erfassen Ihr Projekt, wir erstellen daraus ein Angebot.',
  },
  'termin-mit-anzahlung': {
    label: 'Termin mit Anzahlung',
    hint: 'Sie leisten eine Anzahlung und buchen einen festen Termin.',
  },
};

export function areaByKey(key: AreaKey): NavArea | undefined {
  return NAV_AREAS.find((a) => a.key === key);
}

/**
 * Ob `pathname` zu `href` gehört: gleicher Pfad oder ein Unterpfad davon
 * (`/autoschluessel/marken/vw` gehört zu `/autoschluessel`, `/autoschluesselx` nicht).
 */
export function istAktiv(pathname: string, href: string): boolean {
  const pfad = pathname.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  const ziel = href.replace(/\/+$/, '') || '/';
  if (ziel === '/') return pfad === '/';
  return pfad === ziel || pfad.startsWith(`${ziel}/`);
}

/** Ob die Seite zu einer Gruppe gehört: Gruppenseite, Seite ihres Bereichs oder eine ihrer Rubriken und weiteren Seiten. */
export function gruppeAktiv(pathname: string, gruppe: NavGruppe): boolean {
  if (gruppe.href && istAktiv(pathname, gruppe.href)) return true;
  if (gruppe.bereichHref && istAktiv(pathname, gruppe.bereichHref)) return true;
  return gruppe.rubriken.some((r) => istAktiv(pathname, r.href)) || gruppe.weitere.some((l) => istAktiv(pathname, l.href));
}

/** Der Eintrag, zu dem `pathname` am genauesten passt (längster Treffer), sonst `undefined`. */
export function aktiverEintrag(pathname: string, hrefs: readonly string[]): string | undefined {
  return hrefs
    .filter((href) => istAktiv(pathname, href))
    .sort((a, b) => b.length - a.length)[0];
}

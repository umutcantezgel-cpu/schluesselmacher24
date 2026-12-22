import { FORMULARBILDER } from '@/bilder/formularbilder';
import { fahrzeugVorOrtNoetig } from '@/lib/fahrzeug-vor-ort';
import type { CarKeyService, ImageSlot, InfoHint, KeyKind, MediaImage, UploadSteckplatz, VehicleModel, VisualRef } from '@/lib/types';

/* ==========================================================================
   Beschriftungen für den Autoschlüssel-Assistenten

   Hier stehen ausschließlich Bezeichnungen und Erklärungen zu den
   Aufzählungstypen aus src/lib/types.ts. Preise, Anzahlungen, Vorlaufzeiten
   und Fahrzeugdaten kommen aus der Datenschicht und tauchen hier nicht auf.
   ========================================================================== */

/** Reihenfolge, in der Schlüsselarten angeboten werden. */
export const KEY_KIND_ORDER: KeyKind[] = [
  'mechanisch',
  'funk',
  'klappschluessel',
  'smart-key',
  'keyless',
];

export interface KeyKindOption {
  label: string;
  description: string;
  info: InfoHint;
}

export const KEY_KIND_OPTIONS: Record<KeyKind, KeyKindOption> = {
  mechanisch: {
    label: 'Mechanischer Schlüssel',
    description: 'Schlüssel ohne Tasten und ohne Fernbedienung.',
    info: {
      title: 'Woran Sie einen mechanischen Schlüssel erkennen',
      body:
        'Der Schlüssel hat einen festen Bart und kein Tastenfeld. Er wird ins Schloss gesteckt und '
        + 'gedreht. Ob zusätzlich ein Transponder eingebaut ist, prüfen wir anhand Ihrer Fotos.',
      figure: {
        motif: 'Vergleichsfoto: mechanischer Autoschlüssel ohne Tasten, Bart sichtbar',
        ratio: '4/3',
      },
    },
  },
  funk: {
    label: 'Funkschlüssel',
    description: 'Schlüssel mit Tasten zum Ver- und Entriegeln.',
    info: {
      title: 'Woran Sie einen Funkschlüssel erkennen',
      body:
        'Auf dem Gehäuse sitzen Tasten für Auf- und Zuschließen. Der Bart ist fest mit dem Gehäuse '
        + 'verbunden und klappt nicht ein. Im Inneren sitzt zusätzlich ein Transponder für die Wegfahrsperre.',
      figure: {
        motif: 'Vergleichsfoto: Funkschlüssel mit festem Bart und Tastenfeld',
        ratio: '4/3',
      },
    },
  },
  klappschluessel: {
    label: 'Klappschlüssel',
    description: 'Der Bart klappt auf Knopfdruck aus dem Gehäuse.',
    info: {
      title: 'Woran Sie einen Klappschlüssel erkennen',
      body:
        'Ein Knopf an der Seite lässt den Bart aus dem Gehäuse springen. Zugeklappt ist vom Bart '
        + 'nichts zu sehen. Für die Fertigung brauchen wir ein Foto des ausgeklappten Bartes.',
      figure: {
        motif: 'Vergleichsfoto: Klappschlüssel einmal zugeklappt, einmal ausgeklappt',
        ratio: '4/3',
      },
    },
  },
  'smart-key': {
    label: 'Smart Key',
    description: 'Schlüssel, der in der Tasche bleiben kann; Start per Knopf.',
    info: {
      title: 'Woran Sie einen Smart Key erkennen',
      body:
        'Der Schlüssel muss nicht ins Zündschloss. Gestartet wird über einen Knopf im Fahrzeug. '
        + 'Im Gehäuse steckt meist ein kleiner Notschlüssel, der sich herausziehen lässt.',
      figure: {
        motif: 'Vergleichsfoto: Smart Key mit herausgezogenem Notschlüssel',
        ratio: '4/3',
      },
    },
  },
  keyless: {
    label: 'Keyless (schlüsselloser Zugang)',
    description: 'Fahrzeug öffnet und startet, sobald der Schlüssel in der Nähe ist.',
    info: {
      title: 'Woran Sie ein Keyless-System erkennen',
      body:
        'Das Fahrzeug entriegelt beim Anfassen des Türgriffs, ohne dass Sie eine Taste drücken. '
        + 'Diese Systeme sind aufwendiger in der Beschaffung und im Anlernen.',
      figure: {
        motif: 'Vergleichsfoto: Türgriff mit Sensorfläche für schlüssellosen Zugang',
        ratio: '4/3',
      },
    },
  },
};

/** Auswahl im Schritt „vorhandene Schlüssel“. */
export interface WorkingKeysOption {
  value: number;
  label: string;
  description: string;
}

export const WORKING_KEYS_OPTIONS: WorkingKeysOption[] = [
  {
    value: 0,
    label: 'Kein funktionierender Schlüssel',
    description: 'Alle Schlüssel sind verloren, defekt oder eingeschlossen.',
  },
  {
    value: 1,
    label: 'Ein funktionierender Schlüssel',
    description: 'Ein Schlüssel öffnet und startet das Fahrzeug noch.',
  },
  {
    value: 2,
    label: 'Zwei oder mehr funktionierende Schlüssel',
    description: 'Mehrere Schlüssel sind vorhanden und funktionieren.',
  },
];

export const WORKING_KEYS_INFO: InfoHint = {
  title: 'Warum diese Angabe wichtig ist',
  body:
    'Ist noch ein funktionierender Schlüssel vorhanden, lässt sich der Aufwand meist gut abschätzen. '
    + 'Ohne funktionierenden Schlüssel sind zusätzliche Arbeitsschritte nötig; wir prüfen Ihren '
    + 'Fall dann zuerst einzeln.',
};

export const VIN_INFO: InfoHint = {
  title: 'Fahrgestellnummer (FIN)',
  body:
    'Die 17-stellige Fahrgestellnummer steht in der Zulassungsbescheinigung unter Feld E und oft '
    + 'sichtbar an der Windschutzscheibe. Die Angabe ist freiwillig. Sie hilft uns, den passenden '
    + 'Schlüssel eindeutig zuzuordnen, und ist nicht in jedem Fall erforderlich.',
};

/* ---------- Bildplätze für die Uploads ---------------------------------- */

export interface PhotoSlotDef {
  id: 'vorderseite' | 'rueckseite' | 'bart' | 'detail';
  /** Steckplatz der Datei (FA-KERN-02); der Server prüft die drei Pflichtaufnahmen daran. */
  steckplatz: UploadSteckplatz;
  label: string;
  /** Kurzer Name der Ansicht für Aufzählungen und die Auswahlliste („Seite 2“). */
  kurz: string;
  description: string;
  example: ImageSlot;
  required: boolean;
}

/** Hinweis unter dem Beispiel: gezeichnet oder als Bild aus dem Medien-Paket (R7). */
const ZEICHNUNG_HINWEIS = 'Zeichnung zur Orientierung.';
const SYMBOLBILD_HINWEIS = 'Symbolbild.';

/**
 * Beispielfotos der Fotoplätze (REQ-06), Seitenverhältnis 4:3, aus dem Medien-Paket vom 21.12.2026. Steht das Bild in
 * `formularbilder.ts`, ersetzt es die Zeichnung an jedem Weg. Für beide Seiten fehlt im Katalog noch ein Motiv
 * (Vorschlag M09 und M10); Schlüssel ohne Fahrzeug behalten dort ihre Zeichnung (`foto-plaetze-zylinder.ts`).
 */
const BEISPIELFOTOS: Partial<Record<PhotoSlotDef['id'], MediaImage>> = {
  vorderseite: FORMULARBILDER.M09,
  rueckseite: FORMULARBILDER.M10,
  bart: FORMULARBILDER.M07,
};

function beispiel(id: PhotoSlotDef['id'], motif: string, visual: VisualRef): ImageSlot {
  const bild = BEISPIELFOTOS[id];
  return { motif, ratio: '4/3', visual, ...(bild ? { bild, note: SYMBOLBILD_HINWEIS } : { note: ZEICHNUNG_HINWEIS }) };
}

/** Die drei Pflichtaufnahmen in der Reihenfolge der Foto-Station (REQ-07), danach die freiwillige Nahaufnahme. */
export const KEY_PHOTO_SLOTS: PhotoSlotDef[] = [
  {
    id: 'vorderseite',
    steckplatz: 'schluessel-vorderseite',
    label: 'Seite 1',
    kurz: 'Seite 1',
    description:
      // Untergrund und Blitz stehen einmal in den Fototipps über den Feldern (E4-JURY-02).
      'Legen Sie den Schlüssel hin und fotografieren Sie die Vorderseite von oben. Hat er Tasten, zeigen sie zur Kamera.',
    example: beispiel('vorderseite', 'Beispielfoto: Autoschlüssel von vorn, Tastenseite vollständig und scharf', {
      generator: 'schluessel',
      params: { typ: 'funk', ansicht: 'vorn' },
    }),
    required: true,
  },
  {
    id: 'rueckseite',
    steckplatz: 'schluessel-rueckseite',
    label: 'Schlüssel wenden: Seite 2',
    kurz: 'Seite 2',
    description:
      'Drehen Sie den Schlüssel um und fotografieren Sie die Rückseite mit allen Aufdrucken. Häufig stehen dort '
      + 'Nummern, die wir für die Zuordnung brauchen.',
    example: beispiel('rueckseite', 'Beispielfoto: Autoschlüssel von hinten mit lesbarer Kennzeichnung', {
      generator: 'schluessel',
      params: { typ: 'funk', ansicht: 'hinten' },
    }),
    required: true,
  },
  {
    id: 'bart',
    steckplatz: 'schluessel-spitze',
    // Blick auf das Profil: dritte Ansicht nach dem Meeting vom 21.12.2026 (REQ-06), bisher FA-06-10.
    label: 'Spitze von vorn',
    kurz: 'Spitze von vorn',
    description:
      'Blick auf das Profil: Halten Sie den Schlüssel so, dass die Spitze zur Kamera zeigt. Profil und Fräsungen '
      + 'müssen erkennbar sein. Einen Klappschlüssel klappen Sie dafür aus, bei einem Smart Key ziehen Sie den '
      + 'Notschlüssel heraus.',
    // Das Upload-Feld zeichnet am Steckplatz den Querschnitt von vorn (`visualFuerSteckplatz`).
    example: beispiel('bart', 'Beispielfoto: Blick von vorne auf die Spitze, Profil deutlich erkennbar', {
      generator: 'profilschnitt',
      params: { beschriftung: false },
    }),
    required: true,
  },
  {
    id: 'detail',
    steckplatz: 'sonstiges',
    label: 'Nahaufnahme von Nummern oder Logos (freiwillig)',
    kurz: 'Nahaufnahme',
    description:
      'Wenn auf dem Schlüssel Nummern, Buchstabenfolgen oder ein Logo stehen, hilft uns eine '
      + 'Nahaufnahme davon bei der Zuordnung.',
    example: beispiel('detail', 'Beispielfoto: Nahaufnahme der eingeprägten Nummern auf dem Schlüsselgehäuse', {
      generator: 'schluessel',
      params: { typ: 'funk', ansicht: 'detail' },
    }),
    required: false,
  },
];

export const REGISTRATION_EXAMPLE: ImageSlot = {
  motif: 'Beispielfoto: Zulassungsbescheinigung Teil I, vollständig im Bild und lesbar',
  ratio: '3/2',
  note: ZEICHNUNG_HINWEIS,
};

/**
 * Erklärung zu einer Leistung – aus den gepflegten Leistungsdaten gebaut. Mit Modell gilt dieselbe
 * Regel wie in der Preisermittlung (`fahrzeugVorOrtNoetig`).
 */
export function serviceInfo(service: CarKeyService, model?: VehicleModel | null): InfoHint {
  return {
    title: service.label,
    body:
      `${service.description} `
      + (fahrzeugVorOrtNoetig(service, model)
        ? 'Für diese Leistung muss das Fahrzeug beim Termin verfügbar sein.'
        : 'Für diese Leistung ist das Fahrzeug beim Termin nicht zwingend nötig.'),
  };
}

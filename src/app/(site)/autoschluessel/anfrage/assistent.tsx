'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';

import type {
  CarKeyService,
  Erreichbarkeit,
  ImageSlot,
  InfoHint,
  KeyKind,
  OwnArea,
  PriceQuote,
  SummarySection,
  UploadRef,
  VehicleMake,
} from '@/lib/types';
import { clearFlow, useFlow, type FlowStep } from '@/lib/flow/use-flow';
import { fetchQuote, fetchTerminstandorte, type StandorteResponse } from '@/lib/actions/booking';
import {
  ANFRAGE_KOSTENLOS,
  ANFRAGE_WEITER,
  AUTOSCHLUESSEL_ANFRAGE_QUELLE,
  BAUJAHR_UNBEKANNT,
  ERST_MIT_BUCHUNG,
  OHNE_TERMIN_OHNE_ZAHLUNG,
  ORIENTIERUNG_HINWEIS,
  baujahrText,
  orientierungText,
} from '@/lib/autoschluessel-anfrage';
import { submitRecord } from '@/lib/actions/records';
import { erreichbarkeitSatz } from '@/lib/erreichbarkeit';
import { aktionMelden } from '@/lib/statistik';
import { SCHRITTE_AUTOSCHLUESSEL_ANFRAGE } from '@/lib/wege/naechste-schritte-listen';
import { Alert } from '@/components/ui/alert';
import { Card, CardBody } from '@/components/ui/card';
import { InfoTip } from '@/components/ui/info-tip';
import { mitFoto, type Bildstellenfotos } from '@/components/ui/bildstelle';
import { FlowShell } from '@/components/flow/flow-shell';
import { useFormularSchutz } from '@/components/forms/formular-schutz';
import { Field } from '@/components/forms/field';
import { Select, TextArea, TextInput } from '@/components/forms/controls';
import { OptionCard } from '@/components/forms/option-card';
import { PhotoUpload, alsUpload, uploadErgebnisVon, uploadsAbwarten, type PickedFile } from '@/components/forms/photo-upload';
import { aktuelleFelder, mitUploadHinweis } from '@/components/forms/upload-stand';
import { AbsendeFehler, HilfeBlock } from '@/components/forms/hilfe';
import {
  KEY_KIND_OPTIONS,
  KEY_KIND_ORDER,
  KEY_PHOTO_SLOTS,
  REGISTRATION_EXAMPLE,
  VIN_INFO,
  WORKING_KEYS_INFO,
  WORKING_KEYS_OPTIONS,
  serviceInfo,
} from '@/components/autoschluessel/optionen';
import { FahrzeugSuche, useKatalog, type FahrzeugWahl } from '@/components/autoschluessel/fahrzeug-suche';
import { anfrageHref, fahrzeugZiel, KATALOG_QUELLE, markenZuordnung, reihenJeBestandsmarke, type KatalogEintrag } from '@/components/autoschluessel/fahrzeug-ziel';
import { MarkeModellAuswahl, MotorisierungAuswahl, type MotorWahl } from '@/components/fahrzeug-auswahl/auswahl';
import { generationText, jahreFuerReihe, jahreZurAuswahl } from '@/lib/fahrzeuge/auswahl';
import { FahrzeugNichtGefunden } from '@/components/fahrzeug-anfrage/nicht-gefunden';
import { ETAPPEN } from '@/components/autoschluessel/etappen';
import { AnfrageBestaetigung } from '@/components/autoschluessel/anfrage-bestaetigung';
import { GlyphLaden } from '@/components/visual/glyphen/laden';
import { GlyphWaage } from '@/components/visual/glyphen/waage';
import { SchluesselartZeichnung } from '@/components/visual/schluesselart-zeichnung';
import { WerkstattZeile, type WerkstattAngaben } from '@/components/vertrauen/werkstatt-zeile';
import { telefonLink } from '@/lib/telefon';
import { BESCHREIBUNG_MIN, beschreibungGueltig } from '@/lib/wege/nachweis';
import { ausserhalbDerRegion, ausserhalbHinweis } from '@/lib/terminort';
import {
  schluesselfotosFreiwillig,
  unterlagenSchrittErfuellt,
  unterlagenUploadGescheitert,
  type UploadSlotId,
} from './unterlagen-pruefung';
import { leistungPasst, vorgewaehlteLeistung } from './leistung-vorwahl';

/* ==========================================================================
   Autoschlüssel – kostenlose Anfrage in drei Etappen mit elf Schritten (B28-AUTO-01)
   Prozessart: geführte Anfrage. Kein Termin, keine Zahlung, keine Zustimmung zu
   Zahlungsbedingungen: Das Team prüft die Anfrage und schickt den verbindlichen
   Preis mit einem persönlichen Link; erst dort bucht der Kunde Termin und
   Anzahlung (/autoschluessel/termin-buchen/[id]).
   Alle Fahrzeug-, Leistungs- und Preisdaten kommen aus der Datenschicht; in
   dieser Datei steht kein fachlicher Wert fest.
   ========================================================================== */

const FLOW_ID = 'autoschluessel-anfrage';
/** Erhöhen, sobald sich AssistentData ändert – alte Zwischenstände verfallen. */
const FLOW_VERSION = 5;

/** Kennung für „Modell nicht in der Liste“. */
const OTHER_MODEL = '__nicht-aufgefuehrt';

/** „Fahrzeug nicht gefunden?“: Anfrage mit Fahrzeugschein, drei Schlüsselfotos und Beschreibung (FA-KERN-02B). */
const ANFRAGE_OHNE_MARKE = anfrageHref();

const VIN_PATTERN = /^[A-HJ-NPR-Z0-9]{17}$/i;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const POSTAL_PATTERN = /^\d{4,5}$/;

const COUNTRIES = ['Deutschland', 'Österreich', 'Schweiz'];

const STEPS: FlowStep[] = [
  {
    id: 'marke',
    etappe: ETAPPEN.fahrzeug,
    short: 'Fahrzeug',
    title: 'Welches Fahrzeug haben Sie?',
    hint: 'Geben Sie Marke und Modell ein oder wählen Sie die Marke. So sehen Sie die passenden Schlüsselarten und Preise.',
  },
  {
    id: 'modell',
    etappe: ETAPPEN.fahrzeug,
    short: 'Modell',
    title: 'Welches Modell fahren Sie?',
    hint: 'Das Modell entscheidet darüber, welche Schlüsselarten technisch infrage kommen.',
  },
  {
    id: 'baujahr',
    etappe: ETAPPEN.fahrzeug,
    short: 'Baujahr',
    title: 'Baujahr oder Erstzulassung',
    hint: 'Innerhalb einer Baureihe ändert sich die Schlüsseltechnik oft mit dem Modelljahr. Wissen Sie es nicht, wählen Sie „Weiß ich nicht“.',
  },
  {
    id: 'fahrzeugdaten',
    etappe: ETAPPEN.fahrzeug,
    short: 'Fahrzeugdaten',
    title: 'Weitere Fahrzeugdaten (freiwillig)',
    hint: 'Diese Angaben sind freiwillig. Sie helfen uns, den richtigen Schlüssel eindeutig zuzuordnen.',
  },
  {
    id: 'schluesselart',
    etappe: ETAPPEN.fahrzeug,
    short: 'Schlüsselart',
    title: 'Welche Schlüsselart haben Sie?',
    hint: 'Angezeigt werden nur die Arten, die für Ihr Modell hinterlegt sind.',
  },
  {
    id: 'vorhandene-schluessel',
    etappe: ETAPPEN.fahrzeug,
    short: 'Vorhandene Schlüssel',
    title: 'Wie viele funktionierende Schlüssel haben Sie noch?',
    hint: 'Davon hängt ab, wie aufwendig die Arbeit wird und wie belastbar wir den Preis nennen können.',
  },
  {
    id: 'leistung',
    etappe: ETAPPEN.fahrzeug,
    short: 'Leistung',
    title: 'Was sollen wir für Sie tun?',
    hint: 'Angezeigt werden nur Leistungen, die zu Ihrer Schlüsselart passen.',
  },
  {
    id: 'schluesselfotos',
    etappe: ETAPPEN.fotos,
    short: 'Schlüsselfotos',
    title: 'Fotos Ihres Schlüssels',
    hint: 'Anhand der Fotos erkennen wir Bauform, Profil und Elektronik. Drei Aufnahmen brauchen wir auf jeden Fall.',
  },
  {
    id: 'fahrzeugschein',
    etappe: ETAPPEN.fotos,
    short: 'Fahrzeugschein',
    title: 'Zulassungsbescheinigung Teil I',
    hint: 'Wir fertigen Fahrzeugschlüssel nur für Berechtigte. Dafür brauchen wir einen Nachweis.',
  },
  {
    id: 'kontakt',
    etappe: ETAPPEN.anfrage,
    short: 'Kontakt',
    title: 'Wie erreichen wir Sie?',
    hint: 'Über diese Angaben melden wir uns mit dem verbindlichen Preis, dem Link zur Terminbuchung und bei Rückfragen.',
  },
  {
    id: 'absenden',
    etappe: ETAPPEN.anfrage,
    short: 'Absenden',
    title: 'Kostenlos und unverbindlich anfragen',
    hint: 'Prüfen Sie Ihre Angaben. Mit dem Absenden entstehen Ihnen keine Kosten.',
  },
];

/**
 * Hilfe statt Ausstieg (FA-KERN-02, A-048): Fotos und Fahrzeugschein bleiben Pflicht, ein Weg ohne
 * Unterlagen entfällt. Wer nicht weiterkommt, ruft an, macht später weiter (die Angaben bleiben auf diesem
 * Gerät gespeichert) oder erbittet einen Rückruf. Der Rückruf ist nur eine Kontaktbitte über die
 * bestehende Beratung, kein Auftrag und kein Weg zu einem Schlüssel.
 */
function HilfeBeiUnterlagen({ telefon, erreichbarkeit }: { telefon?: string; erreichbarkeit?: Erreichbarkeit }) {
  const telefonHref = telefonLink(telefon);
  return (
    <div className="rounded-karte bg-surface-muted p-5 sm:p-6">
      <p className="text-body font-semibold text-foreground">Sie kommen hier nicht weiter?</p>
      <ul className="mt-2 max-w-measure space-y-2 text-small text-foreground-muted">
        {telefon && (
          <li>
            Rufen Sie uns an:{' '}
            {telefonHref ? (
              <a href={telefonHref} className="font-semibold tabular-nums text-accent">
                {telefon}
              </a>
            ) : (
              <span className="tabular-nums">{telefon}</span>
            )}
            {erreichbarkeit && <span className="block">{erreichbarkeitSatz(erreichbarkeit)}</span>}
          </li>
        )}
        <li>
          Später weitermachen: Ihre Angaben bleiben auf diesem Gerät gespeichert. Die Fotos wählen Sie dann bitte erneut aus.
        </li>
        <li>
          <Link href="/beratung#rueckruf" className="font-semibold text-accent underline">
            Rückruf erbitten
          </Link>
          : Wir rufen Sie an und klären Ihre Fragen.
        </li>
      </ul>
      <p className="mt-3 max-w-measure text-small text-foreground-muted">
        Die Unterlagen schützen Sie vor Missbrauch: Wir fertigen Fahrzeugschlüssel nur für Berechtigte.
      </p>
    </div>
  );
}

/** Hinweis im Fotoschritt, wenn kein funktionierender Schlüssel mehr da ist (noch nicht bestätigt). */
const HINWEIS_OHNE_SCHLUESSEL =
  'Ist noch ein Schlüssel da, auch ein defekter, fotografieren Sie ihn bitte. Ist keiner mehr da, '
  + 'bestätigen Sie das unten.';

/** Hinweis im Fotoschritt nach der Bestätigung „Ich habe keinen Schlüssel mehr“. */
const HINWEIS_KEIN_SCHLUESSEL_BESTAETIGT =
  'Sie haben bestätigt, dass kein Schlüssel mehr da ist. Die Fotos sind dann freiwillig.';

interface AssistentData {
  makeSlug: string;
  modelSlug: string;
  /** Freitext, wenn das Modell nicht aufgeführt ist. */
  modelOther: string;
  /** Generationen der in der Suche gewählten Reihe (A-047); leer, wenn sie keine trägt. */
  generationen: NonNullable<KatalogEintrag['generationen']>;
  /** Gewählte Generation (Bezeichnung), freiwillig. */
  generation: string;
  /** Kennung der Reihe im Fahrzeugkatalog aus Suche oder Liste (FA-FAHRZEUGDB); leer, wenn unbekannt. */
  reiheId: string;
  /** Gewählte Motorisierung aus der Liste (Schlüssel) oder „frei“; leer: keine Angabe. */
  motor: string;
  /** Typschlüssel aus Feld 2.2 (drei Zeichen), freiwillig. */
  typschluessel: string;
  /** Jahr (vier Ziffern) oder `BAUJAHR_UNBEKANNT` („Weiß ich nicht“). */
  year: string;
  /** Monat der Erstzulassung, freiwillig ("1" bis "12"). */
  registrationMonth: string;
  engine: string;
  vin: string;
  keyKind: KeyKind | '';
  workingKeys: number | null;
  /** Ausdrücklich bestätigt: kein Schlüssel mehr vorhanden (nur bei 0 funktionierenden Schlüsseln). */
  keinSchluesselMehr: boolean;
  serviceId: string;
  entitlementConfirmed: boolean;
  salutation: string;
  firstName: string;
  lastName: string;
  company: string;
  email: string;
  phone: string;
  street: string;
  postalCode: string;
  city: string;
  country: string;
  note: string;
}

/** Schlüssel für die Terminstandorte: Postleitzahl, Land und Leistung. */
function standorteKeyOf(data: AssistentData): string {
  return [data.postalCode.trim(), data.country, data.serviceId].join('|');
}

/**
 * Schlüssel, der alle preisbestimmenden Eingaben zusammenfasst.
 * Ändert sich eine davon, gilt ein zuvor ermittelter Preis als überholt.
 */
function quoteKeyOf(data: AssistentData): string {
  const modelSlug = data.modelSlug === OTHER_MODEL ? '' : data.modelSlug;
  return [
    data.makeSlug,
    modelSlug,
    data.serviceId,
    data.keyKind,
    String(data.workingKeys ?? ''),
  ].join('|');
}

export interface AssistentProps {
  makes: VehicleMake[];
  /** Adresse, unter der die Suche den Fahrzeugkatalog nachlädt (G-14, A-047); ohne sie bleibt nur das Markenraster. */
  katalogAdresse?: string;
  services: CarKeyService[];
  /** Aufbewahrungsfristen in Tagen. */
  retentionDays: { vehicleRegistration: number; keyPhotos: number };
  /** Aktuelles Jahr – auf dem Server ermittelt, damit Server und Browser übereinstimmen. */
  currentYear: number;
  /**
   * Vorbelegung aus ?marke=, ?modell=, ?vorhanden= und ?leistung=. Die Leistung (geprüfte Kennung oder leer)
   * wird gewählt, sobald die Schlüsselart dazu passt (FA-05-09).
   */
  preselect: {
    makeSlug: string;
    modelSlug: string;
    workingKeys: number | null;
    serviceId?: string;
    /**
     * Fahrzeug aus `?reihe=<Kennung>` (FZ-30, A-119), auf dem Server gegen Katalog und gepflegte Marken geprüft:
     * gepflegtes Modell oder „Modell nicht aufgeführt“ einer gepflegten Marke. Geht vor `?marke=` und `?modell=`.
     */
    fahrzeug?: FahrzeugWahl;
  };
  /** Nummer eines stornierten Termins, dessen Anzahlung nicht einging (E-120); der Server prüft sie. */
  vorherigerVorgang?: string;
  /** Werkstatt und Telefon über dem Absendeknopf – fehlt der Standort, entfällt die Zeile. */
  werkstatt?: WerkstattAngaben;
  /** Erreichbarkeit aus den Einstellungen, neben der Telefonnummer in der Hilfe bei den Unterlagen. */
  erreichbarkeit?: Erreichbarkeit;
  /** Regionaler Eigenbereich aus den Einstellungen (FA-KERN-03); ohne Angabe gilt 35*. */
  eigenbereich?: OwnArea;
  /** Fertig gerenderte Tutorial-Hinweise der Seite bei der Hilfe der Unterlagen (FA-INHALT-01B, A-071). */
  tutorialHinweise?: { fotos?: ReactNode; fahrzeugschein?: ReactNode };
  /** Eigene Fotos der Infokästen zu den Schlüsselarten (Global „Bildstellen“, FA-INHALT-04); ohne Foto das Fach-Icon. */
  bildstellen?: Bildstellenfotos;
}

/**
 * Bildstelle der Grafik im Infokasten je Schlüsselart (Global „Bildstellen“, FA-INHALT-04). Die Grafiken selbst
 * stehen in `optionen.ts`; die Schlüssel stehen hier, weil nur dieser Schritt die Infokästen zeigt und andere
 * Formulare `optionen.ts` für die Fotoplätze laden (A-071).
 */
const SCHLUESSELART_STELLE = {
  mechanisch: { stelle: 'autoschluessel-art-mechanisch' },
  funk: { stelle: 'autoschluessel-art-funk' },
  klappschluessel: { stelle: 'autoschluessel-art-klapp' },
  'smart-key': { stelle: 'autoschluessel-smart-key-notschluessel' },
  keyless: { stelle: 'autoschluessel-art-keyless' },
} as const satisfies Record<KeyKind, Required<Pick<ImageSlot, 'stelle'>>>;

/** Erklärung zur Schlüsselart mit dem Foto ihrer Bildstelle, sonst unverändert. */
function schluesselartHinweis(kind: KeyKind, bildstellen: Bildstellenfotos | undefined): InfoHint {
  const info = KEY_KIND_OPTIONS[kind].info;
  if (!info.figure) return info;
  const figure = mitFoto({ ...info.figure, ...SCHLUESSELART_STELLE[kind] }, bildstellen);
  return figure.bild ? { ...info, figure } : info;
}

export function Assistent({
  makes,
  katalogAdresse,
  services,
  retentionDays,
  currentYear,
  preselect,
  werkstatt,
  erreichbarkeit,
  vorherigerVorgang,
  eigenbereich,
  tutorialHinweise,
  bildstellen,
}: AssistentProps) {
  const vorwahl = preselect.fahrzeug;
  const initial = useMemo<AssistentData>(
    () => ({
      // Ein Fahrzeug aus `?reihe=` belegt wie ein Treffer der Suche vor (fahrzeugGewaehlt).
      makeSlug: vorwahl ? vorwahl.ziel.makeSlug : preselect.makeSlug,
      modelSlug: vorwahl ? (vorwahl.ziel.art === 'gepflegt' ? vorwahl.ziel.modelSlug : OTHER_MODEL) : preselect.modelSlug,
      modelOther: vorwahl?.ziel.art === 'marke' ? vorwahl.ziel.modelOther : '',
      generationen: vorwahl?.eintrag.generationen ?? [],
      generation: '',
      reiheId: vorwahl?.eintrag.id ?? '',
      motor: '',
      typschluessel: '',
      year: '',
      registrationMonth: '',
      engine: '',
      vin: '',
      keyKind: '',
      workingKeys: preselect.workingKeys,
      keinSchluesselMehr: false,
      serviceId: preselect.serviceId ?? '',
      entitlementConfirmed: false,
      salutation: '',
      firstName: '',
      lastName: '',
      company: '',
      email: '',
      phone: '',
      street: '',
      postalCode: '',
      city: '',
      country: COUNTRIES[0],
      note: '',
    }),
    [preselect.makeSlug, preselect.modelSlug, preselect.workingKeys, preselect.serviceId, vorwahl],
  );

  /* Dateien bleiben bewusst außerhalb des Zwischenspeichers – sie lassen
     sich nicht im Browserspeicher ablegen und werden nach einem Neuladen
     erneut ausgewählt. */
  const [files, setFiles] = useState<Record<UploadSlotId, PickedFile[]>>(() => ({
    vorderseite: [],
    rueckseite: [],
    bart: [],
    detail: [],
    fahrzeugschein: [],
  }));

  /* Der Preis zur Orientierung wird zusammen mit dem Schlüssel gespeichert, aus
     dem er ermittelt wurde. Ändert sich eine Eingabe, passt der Schlüssel nicht
     mehr – das alte Ergebnis gilt damit automatisch als überholt. */
  const [quoteResult, setQuoteResult] = useState<{
    key: string;
    quote: PriceQuote | null;
    error: string | null;
  } | null>(null);

  /* Terminstandorte (FA-KERN-03) hängen an Postleitzahl, Land und Leistung; der Server ermittelt sie. */
  const [standorteResult, setStandorteResult] = useState<{ key: string; daten: StandorteResponse } | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  // Erster wählbarer Treffer der Fahrzeugsuche: „Weiter“ übernimmt ihn (A-025)
  const [vorschlag, setVorschlag] = useState<FahrzeugWahl | null>(null);
  const [done, setDone] = useState<{
    reference: string;
    summary: SummarySection[];
    notices: string[];
    /** Preis aus den Preisregeln als Text, nur zur Orientierung. */
    orientierung: string | null;
  } | null>(null);

  /* Der Preis zur Orientierung wird über einen Schlüssel an die Eingaben
     gebunden. Die Funktionen sind bewusst vor dem Ablauf definiert. */
  function quoteFor(current: AssistentData): PriceQuote | null {
    return quoteResult?.key === quoteKeyOf(current) ? quoteResult.quote : null;
  }

  function standorteFor(current: AssistentData): StandorteResponse | null {
    return standorteResult?.key === standorteKeyOf(current) ? standorteResult.daten : null;
  }

  const schutz = useFormularSchutz();

  const flow = useFlow<AssistentData>({
    id: FLOW_ID,
    version: FLOW_VERSION,
    steps: STEPS,
    initial,
    validate: (data, stepId) => isStepComplete(data, stepId),
  });

  const data = flow.data;

  /* ---------- Abgeleitete Daten ----------------------------------------- */

  const make = useMemo(
    () => makes.find((m) => m.slug === data.makeSlug) ?? null,
    [makes, data.makeSlug],
  );
  const isOtherModel = data.modelSlug === OTHER_MODEL;
  const model = useMemo(
    () => (make && !isOtherModel ? make.models.find((m) => m.slug === data.modelSlug) ?? null : null),
    [make, isOtherModel, data.modelSlug],
  );
  const keyKinds = useMemo<KeyKind[]>(() => {
    if (model) return KEY_KIND_ORDER.filter((kind) => model.keyKinds.includes(kind));
    if (!make) return [];
    // Ohne konkretes Modell zeigen wir alle Arten, die bei dieser Marke vorkommen.
    const known = new Set(make.models.flatMap((m) => m.keyKinds));
    return KEY_KIND_ORDER.filter((kind) => known.has(kind));
  }, [make, model]);

  const matchingServices = useMemo(
    () =>
      // Ein Zweitschlüssel braucht einen funktionierenden Schlüssel als Vorlage (E4-PROBENUTZER-01).
      data.keyKind ? services.filter((s) => leistungPasst(s, data.keyKind as KeyKind, data.workingKeys)) : [],
    [services, data.keyKind, data.workingKeys],
  );
  const service = useMemo(
    () => services.find((s) => s.id === data.serviceId) ?? null,
    [services, data.serviceId],
  );

  /*
   * Fahrzeugkatalog (FA-FAHRZEUGDB): dieselbe Ladung wie die Suche. Er liefert die Liste Marke → Modell, die
   * Reihe zu einem gepflegten Modell (Generationen, Motorisierungen) und das Ziel eines Listeneintrags.
   */
  const katalogStand = useKatalog(katalogAdresse ?? '');
  const katalogLaden = katalogStand.laden;
  const katalogLadenWennDa = useMemo(() => (katalogAdresse ? katalogLaden : () => {}), [katalogAdresse, katalogLaden]);
  const katalogMarken = useMemo(() => markenZuordnung(katalogStand.katalog, makes), [katalogStand.katalog, makes]);
  /** Modellreihen des Katalogs je gepflegter Marke: Zahl an den Marken-Kacheln und Liste im Schritt Modell (A-091). */
  const katalogReihenJeMarke = useMemo(() => reihenJeBestandsmarke(katalogStand.katalog, katalogMarken), [katalogStand.katalog, katalogMarken]);
  /**
   * Liste statt Karten im Schritt Modell, sobald der Katalog die Marke kennt (während er lädt, die Liste im
   * Ladezustand). Ohne Katalog, bei einem Fehler oder ohne Reihen der Marke bleiben die gepflegten Modelle.
   */
  const modellReihen = make ? (katalogReihenJeMarke.get(make.slug) ?? []) : [];
  const modellAusListe =
    Boolean(katalogAdresse) && katalogStand.status !== 'fehler' && !(katalogStand.status === 'bereit' && modellReihen.length === 0);
  /** „Mein Modell ist nicht aufgeführt“ mit eigener Bezeichnung; eine Reihe aus der Liste zählt nicht dazu. */
  const freiesModell = isOtherModel && !data.reiheId;

  /**
   * Zahl an einer Marken-Kachel: so viele Modelle, wie der Schritt Modell danach anbietet, mit Katalog die
   * Modellreihen der Datenbank. Solange der Katalog lädt, keine Zahl (nie eine, die gleich wieder wechselt).
   */
  function modellZahl(entry: VehicleMake): number | null {
    if (!katalogAdresse || katalogStand.status === 'fehler') return entry.models.length;
    if (katalogStand.status !== 'bereit') return null;
    return katalogReihenJeMarke.get(entry.slug)?.length || entry.models.length;
  }
  /** Reihe des Katalogs: aus Suche oder Liste, sonst die Reihe, die auf das gepflegte Modell verweist. */
  const reihe = useMemo<KatalogEintrag | null>(() => {
    if (data.reiheId) return katalogStand.katalog.find((e) => e.id === data.reiheId) ?? null;
    if (!data.makeSlug || !data.modelSlug || data.modelSlug === OTHER_MODEL) return null;
    return katalogStand.katalog.find((e) => e.bestandsModell === `${data.makeSlug}/${data.modelSlug}`) ?? null;
  }, [katalogStand.katalog, data.reiheId, data.makeSlug, data.modelSlug]);
  /**
   * Generationen zur Auswahl: aus der gewählten Reihe, sonst aus der Reihe des gepflegten Modells. Beim gepflegten
   * Modell nur die, deren Bauzeitraum seine Jahre berührt (sonst böte „Golf I“ die Jahre ab 2003 an).
   */
  const generationen = useMemo(() => {
    const alle = data.generationen.length > 0 ? data.generationen : (reihe?.generationen ?? []);
    if (!model) return alle;
    const bis = model.yearTo ?? currentYear;
    return alle.filter((g) => !g.baujahrVon || (g.baujahrVon <= bis && (g.baujahrBis ?? currentYear) >= model.yearFrom));
  }, [data.generationen, reihe, model, currentYear]);
  const reiheFuerMotor = data.reiheId || reihe?.id || null;
  useEffect(() => {
    // Modellliste, Generationen und Motorisierungen brauchen den Katalog auch ohne Suche (Weg über das Markenraster).
    if (flow.step.id === 'modell' || flow.step.id === 'baujahr' || flow.step.id === 'fahrzeugdaten') katalogLadenWennDa();
  }, [flow.step.id, katalogLadenWennDa]);

  /** Auswahl über die Listen Marke → Modell im ersten Schritt. */
  const [listenMarke, setListenMarke] = useState('');
  const [listenReihe, setListenReihe] = useState<KatalogEintrag | null>(null);
  const listenZiel = listenReihe ? fahrzeugZiel(listenReihe, makes, katalogMarken) : null;

  const years = useMemo(() => {
    // Gepflegtes Modell: seine Jahre (dafür gelten Preise und Schlüsselarten). Jede andere Reihe: die Jahre aus
    // Katalog und Generationen, ohne Bauzeitraum ab 1950 (FZ-24, A-119); früher begann die Liste beim
    // frühesten gepflegten Modell der Marke, ein VW Käfer hatte so kein passendes Jahr.
    const { von, bis } = model
      ? { von: model.yearFrom, bis: model.yearTo ?? currentYear }
      : jahreFuerReihe(reihe ?? { generationen: data.generationen }, currentYear);
    // Gewählte Generation mit Bauzeitraum (A-047): nur ihre Jahre, sonst die Jahre wie bisher.
    return jahreZurAuswahl(von, bis, generationen.find((g) => g.bezeichnung === data.generation));
  }, [model, reihe, currentYear, generationen, data.generation, data.generationen]);

  const months = useMemo(() => {
    const formatter = new Intl.DateTimeFormat('de-DE', { month: 'long' });
    return Array.from({ length: 12 }, (_, index) => ({
      value: String(index + 1),
      label: formatter.format(new Date(Date.UTC(2000, index, 1))),
    }));
  }, []);

  const modelName = isOtherModel ? data.modelOther.trim() : model?.name ?? '';
  const fotosFreiwillig = schluesselfotosFreiwillig(data.workingKeys, data.keinSchluesselMehr);

  /* ---------- Schrittprüfung -------------------------------------------- */

  /** `dateien`: beim Absenden der Stand nach dem Warten auf die Uploads, sonst der Zustand (FA-QA-01-UPLOAD). */
  function isStepComplete(current: AssistentData, stepId: string, dateien: Record<UploadSlotId, PickedFile[]> = files): boolean {
    switch (stepId) {
      case 'marke':
        return Boolean(current.makeSlug);
      case 'modell':
        return current.modelSlug === OTHER_MODEL
          ? current.modelOther.trim().length >= 2
          : Boolean(current.modelSlug);
      case 'baujahr':
        return /^\d{4}$/.test(current.year) || current.year === BAUJAHR_UNBEKANNT;
      case 'fahrzeugdaten':
        return current.vin.trim() === '' || VIN_PATTERN.test(current.vin.trim());
      case 'schluesselart':
        return Boolean(current.keyKind);
      case 'vorhandene-schluessel':
        return current.workingKeys !== null;
      case 'leistung':
        return Boolean(current.serviceId);
      case 'schluesselfotos':
      case 'fahrzeugschein':
        return unterlagenSchrittErfuellt(stepId, current, dateien);
      case 'kontakt':
        return isContactComplete(current);
      default:
        return true;
    }
  }

  function blockedHint(stepId: string, dateien: Record<UploadSlotId, PickedFile[]> = files): string {
    switch (stepId) {
      case 'marke':
        return 'Bitte wählen Sie zuerst Ihr Fahrzeug.';
      case 'modell':
        return isOtherModel
          ? 'Bitte tragen Sie die Modellbezeichnung ein.'
          : 'Bitte wählen Sie ein Modell aus.';
      case 'baujahr':
        return 'Bitte wählen Sie das Baujahr oder das Jahr der Erstzulassung, oder „Weiß ich nicht“.';
      case 'fahrzeugdaten':
        return 'Die Fahrgestellnummer besteht aus genau 17 Zeichen. Bitte prüfen Sie die Eingabe oder lassen Sie das Feld leer.';
      case 'schluesselart':
        return 'Bitte wählen Sie die Schlüsselart aus.';
      case 'vorhandene-schluessel':
        return 'Bitte geben Sie an, wie viele Schlüssel noch funktionieren.';
      case 'leistung':
        return 'Bitte wählen Sie die gewünschte Leistung aus.';
      // Ein gescheiterter Upload zählt nicht als Datei; der Hinweis sagt dann, warum (FA-QA-01-UPLOAD).
      case 'schluesselfotos':
        return mitUploadHinweis(
          data.workingKeys === 0
            ? 'Bitte laden Sie Vorderseite, Rückseite und Spitze Ihres Schlüssels hoch oder bestätigen Sie, dass Sie keinen Schlüssel mehr haben.'
            : 'Bitte laden Sie Vorderseite, Rückseite und Spitze Ihres Schlüssels hoch.',
          unterlagenUploadGescheitert(stepId, data, dateien),
        );
      case 'fahrzeugschein':
        return mitUploadHinweis(
          'Bitte laden Sie die Zulassungsbescheinigung hoch und bestätigen Sie Ihre Berechtigung.',
          unterlagenUploadGescheitert(stepId, data, dateien),
        );
      case 'kontakt':
        return `Bitte füllen Sie Name, E-Mail-Adresse, Telefonnummer, Postleitzahl und Ort aus und beschreiben Sie Ihr Anliegen kurz (mindestens ${BESCHREIBUNG_MIN} Zeichen).`;
      default:
        return '';
    }
  }

  /* ---------- Auswahl zurücksetzen, wenn sich die Grundlage ändert ------- */

  /** Neue Reihe: Generation, Motorisierung und Typschlüssel gelten nicht mehr. */
  const OHNE_REIHE: Partial<AssistentData> = { generationen: [], generation: '', reiheId: '', motor: '', typschluessel: '' };

  function selectMake(slug: string) {
    flow.update({
      makeSlug: slug,
      modelSlug: '',
      modelOther: '',
      ...OHNE_REIHE,
      ...(data.motor ? { engine: '' } : {}),
      year: '',
      keyKind: '',
      serviceId: '',
    });
  }

  /**
   * Treffer der Fahrzeugsuche: gepflegtes Modell direkt zum Baujahr, sonst „Modell nicht aufgeführt“
   * vorbelegt. Trägt die Reihe Generationen, bietet der Schritt Baujahr sie zur Auswahl an (A-047).
   */
  function fahrzeugGewaehlt({ ziel, eintrag }: FahrzeugWahl) {
    const neu: Partial<AssistentData> = {
      makeSlug: ziel.makeSlug,
      modelSlug: ziel.art === 'gepflegt' ? ziel.modelSlug : OTHER_MODEL,
      modelOther: ziel.art === 'gepflegt' ? '' : ziel.modelOther,
      ...OHNE_REIHE,
      ...(data.motor ? { engine: '' } : {}),
      generationen: eintrag.generationen ?? [],
      reiheId: eintrag.id,
      year: '',
      keyKind: '',
      serviceId: '',
    };
    flow.updateAndGoTo(neu, ziel.art === 'gepflegt' ? 'baujahr' : 'modell');
  }

  function selectModel(slug: string) {
    flow.update({
      modelSlug: slug,
      modelOther: '',
      ...OHNE_REIHE,
      ...(data.motor ? { engine: '' } : {}),
      year: '',
      keyKind: '',
      serviceId: '',
    });
  }

  /**
   * Modellreihe aus der Liste im Schritt Modell (A-091): ein gepflegtes Modell wie seine Karte, jede andere Reihe
   * als „Modell nicht aufgeführt“ mit ihrem Namen, beide mit Reihe (Generationen, Motorisierungen) wie ein
   * Treffer der Suche. Gepflegt zählt nur ein Modell der gewählten Marke.
   */
  function modellReiheGewaehlt(eintrag: KatalogEintrag | null) {
    if (!eintrag) {
      selectModel('');
      return;
    }
    const ziel = fahrzeugZiel(eintrag, makes, katalogMarken);
    const gepflegt = ziel.art === 'gepflegt' && ziel.makeSlug === data.makeSlug ? ziel.modelSlug : '';
    flow.update({
      modelSlug: gepflegt || OTHER_MODEL,
      modelOther: gepflegt ? '' : eintrag.reihe,
      ...OHNE_REIHE,
      ...(data.motor ? { engine: '' } : {}),
      generationen: eintrag.generationen ?? [],
      reiheId: eintrag.id,
      year: '',
      keyKind: '',
      serviceId: '',
    });
  }

  function selectKeyKind(kind: string) {
    flow.update({
      keyKind: kind as KeyKind,
      // Leistung aus der Adresse (etwa von der Seite Fahrzeugöffnung), wenn sie zur Art passt (FA-05-09).
      serviceId: vorgewaehlteLeistung(preselect.serviceId ?? '', services, kind as KeyKind, data.workingKeys),
    });
  }

  function selectService(id: string) {
    flow.update({ serviceId: id });
  }

  function selectWorkingKeys(value: number) {
    // Totalverlust gilt nur bei 0 funktionierenden Schlüsseln (FA-KERN-02).
    // Eine vorgewählte Leistung, die zur neuen Zahl nicht mehr passt (Zweitschlüssel ohne Vorlage, Ersatz bei Verlust trotz
    // funktionierendem Schlüssel), entfällt.
    const serviceId = vorgewaehlteLeistung(data.serviceId, services, data.keyKind, value) || (data.keyKind ? '' : data.serviceId);
    flow.update({ workingKeys: value, keinSchluesselMehr: value === 0 && data.keinSchluesselMehr, serviceId });
  }

  function setSlotFiles(slot: UploadSlotId, next: PickedFile[]) {
    setFiles((prev) => ({ ...prev, [slot]: next }));
  }

  /* ---------- Preis zur Orientierung ermitteln -------------------------- */

  // Nur als unverbindliche Orientierung im letzten Schritt; der Server prüft beim Absenden selbst.
  const needsQuote = flow.step.id === 'absenden';
  const hasQuoteInputs = Boolean(
    data.makeSlug && data.serviceId && data.keyKind && data.workingKeys !== null,
  );
  const quoteKey = quoteKeyOf(data);
  const quote = quoteFor(data);
  const quoteError = quoteResult?.key === quoteKey ? quoteResult.error : null;
  const quoteLoading = needsQuote && hasQuoteInputs && quoteResult?.key !== quoteKey;

  useEffect(() => {
    if (!needsQuote || !hasQuoteInputs) return;

    let cancelled = false;
    const failure = 'Der Preis konnte nicht ermittelt werden. Bitte versuchen Sie es erneut.';

    fetchQuote({
      makeSlug: data.makeSlug,
      modelSlug: model?.slug,
      serviceId: data.serviceId,
      keyKind: data.keyKind as KeyKind,
      workingKeys: data.workingKeys ?? 0,
    })
      .then((response) => {
        if (cancelled) return;
        setQuoteResult(
          response.ok && response.quote
            ? { key: quoteKey, quote: response.quote, error: null }
            : { key: quoteKey, quote: null, error: response.error ?? failure },
        );
      })
      .catch(() => {
        if (!cancelled) setQuoteResult({ key: quoteKey, quote: null, error: failure });
      });

    return () => {
      cancelled = true;
    };
  }, [needsQuote, hasQuoteInputs, quoteKey, data.makeSlug, model?.slug, data.serviceId, data.keyKind, data.workingKeys]);

  /* ---------- Terminstandorte laden (FA-KERN-03) ------------------------- */

  /* Nur für den Hinweis im Kontaktschritt: Termine in der Werkstatt, außer der Server bietet einen
     Partnerbetrieb an. Den Terminort wählt der Kunde erst bei der Buchung nach der Freigabe. */
  const standorteKey = standorteKeyOf(data);
  const standorte = standorteFor(data);
  const kontaktVollstaendig = isContactComplete(data);
  const needsStandorte = flow.step.id === 'kontakt' || flow.step.id === 'absenden';

  useEffect(() => {
    if (!needsStandorte || !kontaktVollstaendig) return;
    let cancelled = false;
    fetchTerminstandorte({ postleitzahl: data.postalCode.trim(), land: data.country, leistung: data.serviceId })
      .then((daten) => {
        if (!cancelled) setStandorteResult({ key: standorteKey, daten });
      })
      .catch(() => {
        // Ohne Antwort bleibt es beim Werkstatttermin wie bisher.
        if (!cancelled) setStandorteResult({ key: standorteKey, daten: { standorte: [{ standort: 'werkstatt', weg: 'hauptzentrale' }], ohnePartner: false } });
      });
    return () => {
      cancelled = true;
    };
  }, [needsStandorte, kontaktVollstaendig, standorteKey, data.postalCode, data.country, data.serviceId]);

  /* ---------- Zusammenfassung und Absenden ------------------------------ */

  function buildUploads(): Array<Omit<UploadRef, 'id' | 'uploadedAt'>> {
    const result: Array<Omit<UploadRef, 'id' | 'uploadedAt'>> = [];
    // Jede Datei mit ihrem Steckplatz (FA-KERN-02); der Server prüft die drei Pflichtaufnahmen daran.
    for (const slot of KEY_PHOTO_SLOTS) {
      for (const file of files[slot.id]) {
        result.push(alsUpload(file, 'schluesselfoto', slot.steckplatz));
      }
    }
    for (const file of files.fahrzeugschein) {
      result.push(alsUpload(file, 'fahrzeugschein', 'fahrzeugschein'));
    }
    return result;
  }

  /** Angaben des Kunden. Leistung, Marke und Modell setzt der Server aus den Stammdaten, den Preis zur Orientierung ebenso. */
  function buildSummary(current: PriceQuote | null): SummarySection[] {
    const vehicleRows = [
      { label: 'Marke', value: make?.name ?? '–' },
      {
        label: 'Modell',
        value: isOtherModel ? `${modelName} (nicht in der Liste aufgeführt)` : modelName || '–',
      },
      ...(data.generation ? [{ label: 'Generation', value: data.generation }] : []),
      {
        label: 'Baujahr / Erstzulassung',
        value: data.registrationMonth && data.year !== BAUJAHR_UNBEKANNT
          ? `${months.find((m) => m.value === data.registrationMonth)?.label ?? ''} ${data.year}`
          : baujahrText(data.year),
      },
    ];
    if (data.engine.trim()) vehicleRows.push({ label: 'Motorisierung', value: data.engine.trim() });
    if (data.vin.trim()) {
      vehicleRows.push({ label: 'Fahrgestellnummer', value: data.vin.trim().toUpperCase() });
    }

    const keyKindLabel = data.keyKind ? KEY_KIND_OPTIONS[data.keyKind as KeyKind].label : '–';
    const anzahlFotos = KEY_PHOTO_SLOTS.reduce((sum, slot) => sum + files[slot.id].length, 0);
    const workingKeysLabel =
      WORKING_KEYS_OPTIONS.find((option) => option.value === data.workingKeys)?.label ?? '–';

    const sections: SummarySection[] = [
      { title: 'Fahrzeug', rows: vehicleRows },
      {
        title: 'Schlüssel und Leistung',
        rows: [
          { label: 'Schlüsselart', value: keyKindLabel },
          { label: 'Funktionierende Schlüssel', value: workingKeysLabel },
          { label: 'Gewünschte Leistung', value: service?.label ?? '–' },
          ...(current
            ? [{ label: 'Fahrzeug beim Termin', value: current.requiresVehicleOnSite ? 'wird benötigt' : 'nicht zwingend nötig' }]
            : []),
        ],
      },
      {
        title: 'Kontakt',
        rows: [
          {
            label: 'Name',
            value: [data.salutation, data.firstName.trim(), data.lastName.trim()]
              .filter(Boolean)
              .join(' '),
          },
          ...(data.company.trim() ? [{ label: 'Firma', value: data.company.trim() }] : []),
          { label: 'E-Mail', value: data.email.trim() },
          { label: 'Telefon', value: data.phone.trim() },
          {
            label: 'Anschrift',
            value: [
              data.street.trim(),
              `${data.postalCode.trim()} ${data.city.trim()}`.trim(),
              data.country,
            ]
              .filter(Boolean)
              .join(', '),
          },
          { label: 'Ihr Anliegen', value: data.note.trim() },
        ],
      },
      {
        title: 'Unterlagen',
        rows: [
          {
            label: 'Schlüsselfotos',
            value:
              anzahlFotos === 0 && fotosFreiwillig
                ? 'keine Schlüsselfotos (kein Schlüssel vorhanden)'
                : `${anzahlFotos} Datei(en)`,
          },
          { label: 'Zulassungsbescheinigung', value: `${files.fahrzeugschein.length} Datei(en)` },
        ],
      },
    ];

    return sections;
  }

  /** Erster Schritt, der noch nicht vollständig ist – sonst null. */
  function firstIncompleteStep(dateien: Record<UploadSlotId, PickedFile[]> = files): FlowStep | null {
    return STEPS.find((step) => !isStepComplete(data, step.id, dateien)) ?? null;
  }

  async function handleSubmit() {
    // Laufende Uploads abschließen, damit ihre Kennungen mitgehen.
    await uploadsAbwarten();

    /* Ein geladener Zwischenstand enthält keine Dateien mehr. Deshalb vor dem
       Absenden noch einmal jeden Schritt prüfen und notfalls dorthin zurück. Maßgeblich
       ist der Stand nach dem Warten: Ein Upload kann inzwischen gescheitert sein (FA-QA-01-UPLOAD). */
    const dateienJetzt = aktuelleFelder(files, uploadErgebnisVon);
    const incomplete = firstIncompleteStep(dateienJetzt);
    if (incomplete) {
      setSubmitError(
        `Bitte ergänzen Sie zuerst den Schritt „${incomplete.title}“. ${blockedHint(incomplete.id, dateienJetzt)}`,
      );
      flow.goTo(incomplete.id);
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    const summary = buildSummary(quote);

    try {
      // Kostenlose Anfrage (B28-AUTO-01): ohne Termin, ohne Zahlung, ohne Zustimmung zu Zahlungsbedingungen.
      const result = await submitRecord({
        kind: 'anfrage',
        area: 'autoschluessel',
        process: 'gefuehrte-anfrage',
        contact: {
          salutation: data.salutation || undefined,
          firstName: data.firstName.trim(),
          lastName: data.lastName.trim(),
          company: data.company.trim() || undefined,
          email: data.email.trim(),
          phone: data.phone.trim(),
          street: data.street.trim() || undefined,
          postalCode: data.postalCode.trim(),
          city: data.city.trim(),
          country: data.country,
        },
        payload: {
          quelle: AUTOSCHLUESSEL_ANFRAGE_QUELLE,
          ...(vorherigerVorgang ? { vorherigerVorgang } : {}),
          makeSlug: data.makeSlug,
          makeName: make?.name,
          modelSlug: isOtherModel ? null : model?.slug,
          modelName,
          modelNotListed: isOtherModel,
          year: data.year,
          registrationMonth: data.year === BAUJAHR_UNBEKANNT ? null : data.registrationMonth || null,
          generation: data.generation || null,
          engine: data.engine.trim() || null,
          typschluessel: data.typschluessel || null,
          fahrzeugreihe: reiheFuerMotor,
          vin: data.vin.trim().toUpperCase() || null,
          keyKind: data.keyKind,
          workingKeys: data.workingKeys,
          keinSchluesselMehr: data.workingKeys === 0 && data.keinSchluesselMehr,
          serviceId: data.serviceId,
          serviceLabel: service?.label,
          note: data.note.trim(),
          entitlementConfirmed: data.entitlementConfirmed,
        },
        summary,
        uploads: buildUploads(),
        // Der Server prüft Fahrzeug und Leistung gegen die Stammdaten; ein Preis daraus ist nur Orientierung.
        verify: {
          kind: 'autoschluessel',
          makeSlug: data.makeSlug,
          modelSlug: isOtherModel ? null : (model?.slug ?? null),
          serviceId: data.serviceId,
          keyKind: data.keyKind as KeyKind,
          workingKeys: data.workingKeys ?? 0,
        },
        schutz: await schutz.daten(),
      });
      schutz.antwortBeachten(result);

      if (result.ok && result.reference) {
        // Messung (nur mit Einwilligung in die Statistik): Anfrage zum Termin abgesendet.
        aktionMelden('terminanfrage', 'autoschluessel');
        setDone({
          reference: result.reference,
          summary,
          notices: result.notices,
          orientierung: quote ? orientierungText(quote) : null,
        });
        clearFlow(FLOW_ID);
      } else {
        setSubmitError(
          result.error ?? 'Ihre Anfrage konnte nicht gespeichert werden. Bitte versuchen Sie es erneut.',
        );
      }
    } catch {
      setSubmitError('Ihre Anfrage konnte nicht gespeichert werden. Bitte versuchen Sie es erneut.');
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <AnfrageBestaetigung
        reference={done.reference}
        summary={done.summary}
        notices={done.notices}
        orientierung={done.orientierung}
      />
    );
  }

  /* ---------- Darstellung der einzelnen Schritte ------------------------ */

  /* Ohne funktionierenden Schlüssel ersetzt ein eigener Hinweis den des Fotoschritts: vor der Bestätigung
     der Weg dorthin, danach die Bestätigung selbst. Der Rahmen zeigt den Hinweis aus dem aktuellen Schritt. */
  const anzeigeFlow =
    flow.step.id === 'schluesselfotos' && data.workingKeys === 0
      ? { ...flow, step: { ...flow.step, hint: fotosFreiwillig ? HINWEIS_KEIN_SCHLUESSEL_BESTAETIGT : HINWEIS_OHNE_SCHLUESSEL } }
      : flow;

  // Telefon und Erreichbarkeit für Hilfe und Fehlermeldung (FA-QA-02).
  const hilfe = { telefon: werkstatt?.telefon, erreichbarkeit };
  const dateienGewaehlt = Object.values(files).some((liste) => liste.length > 0);

  return (
    <FlowShell
      flow={anzeigeFlow}
      ungesichert={dateienGewaehlt}
      mitDateien
      title="Autoschlüssel: kostenlose Anfrage"
      submitLabel="Kostenlos anfragen"
      onSubmit={handleSubmit}
      submitting={submitting}
      blockedHint={blockedHint(flow.step.id)}
      vorschlag={
        flow.step.id === 'marke' && !data.makeSlug && vorschlag
          ? { hinweis: `Weiter mit ${vorschlag.ziel.name}`, onWeiter: () => fahrzeugGewaehlt(vorschlag) }
          : null
      }
      raster="seite"
      schutz={schutz}
      abschlussHinweis={
        werkstatt?.standort && (
          <WerkstattZeile standort={werkstatt.standort} telefon={werkstatt.telefon} />
        )
      }
    >
      {submitError && <AbsendeFehler fehler={submitError} hilfe={hilfe} className="mb-5" />}

      {/* 1 – Marke */}
      {flow.step.id === 'marke' && (
        <div className="space-y-4">
          {/* Fahrzeug aus dem Link (?reihe=, A-119): sichtbar übernommen, ein Klick führt weiter wie ein Treffer. */}
          {vorwahl && data.reiheId === vorwahl.eintrag.id && (
            <div data-block="fahrzeug-aus-link" className="rounded-karte border border-accent/40 bg-surface p-4 text-small">
              <p className="text-foreground">
                Aus dem Link übernommen: <strong>{vorwahl.ziel.name}</strong>
              </p>
              <button
                type="button"
                onClick={() => fahrzeugGewaehlt(vorwahl)}
                className="mt-1 inline-flex min-h-touch items-center font-semibold text-accent hover:underline"
              >
                {vorwahl.ziel.art === 'gepflegt' ? 'Weiter zum Baujahr' : 'Weiter zum Modell'}
              </button>
            </div>
          )}
          {katalogAdresse && (
            <>
              <FahrzeugSuche katalogAdresse={katalogAdresse} makes={makes} onWahl={fahrzeugGewaehlt} onVorschlag={setVorschlag} mitQuelle={false} nichtGefunden={false} />
              {/* Alle Marken und Modelle über Listen (FA-FAHRZEUGDB, A-089). */}
              <div className="space-y-3 rounded-karte bg-surface-muted p-5 sm:p-6">
                <p className="text-caption font-semibold text-foreground-muted">Oder aus der Liste wählen</p>
                <MarkeModellAuswahl
                  katalog={katalogStand.katalog}
                  status={katalogStand.status}
                  laden={katalogLadenWennDa}
                  marke={listenMarke}
                  reiheId={listenReihe?.id ?? ''}
                  onMarke={setListenMarke}
                  onReihe={(eintrag) => {
                    setListenReihe(eintrag);
                    const ziel = eintrag ? fahrzeugZiel(eintrag, makes, katalogMarken) : null;
                    // Wie der erste Treffer der Suche: „Weiter“ übernimmt das gewählte Fahrzeug (A-025).
                    setVorschlag(eintrag && ziel && ziel.art !== 'anfrage' ? { ziel, eintrag } : null);
                  }}
                />
                {listenReihe && listenZiel && (
                  listenZiel.art === 'anfrage' ? (
                    <p className="text-small text-foreground-muted">
                      Für den {listenZiel.name} prüfen wir Ihre Angaben persönlich.{' '}
                      <Link href={anfrageHref({ marke: listenReihe.marke, reihe: listenReihe.reihe })} className="font-semibold text-accent hover:underline">
                        Weiter zur Anfrage mit Fahrzeugschein und drei Schlüsselfotos
                      </Link>
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fahrzeugGewaehlt({ ziel: listenZiel, eintrag: listenReihe })}
                      className="inline-flex min-h-touch items-center text-body font-semibold text-accent hover:underline"
                    >
                      Weiter mit {listenZiel.name}
                    </button>
                  )
                )}
              </div>
              <p className="pt-2 text-caption font-semibold text-foreground-muted">Oder Marke wählen</p>
            </>
          )}
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
            {makes.map((entry) => {
              // Zahl wie im Schritt Modell danach (A-091); während der Katalog lädt, eine leere Zeile gleicher Höhe.
              const zahl = modellZahl(entry);
              return (
                <OptionCard
                  key={entry.id}
                  name="marke"
                  value={entry.slug}
                  checked={data.makeSlug === entry.slug}
                  onSelect={selectMake}
                  title={entry.name}
                  description={
                    <span className="whitespace-nowrap tabular-nums">
                      {zahl === null ? ' ' : `${zahl} ${zahl === 1 ? 'Modell' : 'Modelle'}`}
                    </span>
                  }
                />
              );
            })}
          </div>
          {/* Fester Block am Ende des Fahrzeugschritts (FA-KERN-02B): Fahrzeug nicht gefunden, mit Telefon. */}
          <FahrzeugNichtGefunden href={ANFRAGE_OHNE_MARKE} telefon={werkstatt?.telefon} erreichbarkeit={erreichbarkeit} />
          {/* Quelle des Katalogs am Ende des Schritts statt im Arbeitsfluss (A-025, MA-17) */}
          {katalogAdresse && <p className="text-caption text-foreground-muted">{KATALOG_QUELLE}</p>}
        </div>
      )}

      {/* 2 – Modell */}
      {flow.step.id === 'modell' && make && (
        <div className="space-y-4">
          {modellAusListe ? (
            <>
              {/* Alle Modellreihen der Marke aus dem Fahrzeugkatalog, so viele wie an der Kachel (A-091). */}
              <Field
                label="Modell"
                hint={
                  katalogStand.status === 'bereit'
                    ? `${modellReihen.length} ${modellReihen.length === 1 ? 'Modellreihe' : 'Modellreihen'} von ${make.name}`
                    : undefined
                }
              >
                {({ id, describedBy }) => (
                  <Select
                    id={id}
                    aria-describedby={describedBy}
                    value={reihe && modellReihen.some((r) => r.id === reihe.id) ? reihe.id : ''}
                    disabled={katalogStand.status !== 'bereit'}
                    onChange={(event) => modellReiheGewaehlt(modellReihen.find((r) => r.id === event.target.value) ?? null)}
                  >
                    <option value="">{katalogStand.status === 'bereit' ? 'Bitte wählen' : 'Liste wird geladen …'}</option>
                    {modellReihen.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.reihe}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <OptionCard
                name="modell"
                value={OTHER_MODEL}
                checked={freiesModell}
                onSelect={selectModel}
                title="Mein Modell ist nicht aufgeführt"
                description="Wir ordnen Ihr Fahrzeug anhand Ihrer Angaben und Fotos manuell zu."
              />
            </>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {make.models.map((entry) => (
                <OptionCard
                  key={entry.id}
                  name="modell"
                  value={entry.slug}
                  checked={data.modelSlug === entry.slug}
                  onSelect={selectModel}
                  title={entry.name}
                  description={`ab ${entry.yearFrom}${entry.yearTo ? ` bis ${entry.yearTo}` : ''}`}
                />
              ))}
              <OptionCard
                name="modell"
                value={OTHER_MODEL}
                checked={freiesModell}
                onSelect={selectModel}
                title="Mein Modell ist nicht aufgeführt"
                description="Wir ordnen Ihr Fahrzeug anhand Ihrer Angaben und Fotos manuell zu."
              />
            </div>
          )}

          {freiesModell && (
            <Field
              label="Modellbezeichnung"
              required
              hint="Bitte so genau wie möglich, zum Beispiel Baureihe und Ausstattungsvariante."
            >
              {({ id, describedBy, invalid }) => (
                <TextInput
                  id={id}
                  aria-describedby={describedBy}
                  invalid={invalid}
                  value={data.modelOther}
                  onChange={(event) => flow.set('modelOther', event.target.value)}
                  autoComplete="off"
                />
              )}
            </Field>
          )}

          {make.intro && (
            <p className="text-small leading-relaxed text-foreground-muted">{make.intro}</p>
          )}
        </div>
      )}

      {/* 3 – Baujahr / Erstzulassung */}
      {flow.step.id === 'baujahr' && (
        <div className="grid gap-4 sm:grid-cols-2">
          {make && (
            <p className="flex flex-wrap items-baseline gap-x-3 text-body text-foreground sm:col-span-2">
              <span>
                Ihr Fahrzeug: <strong className="font-semibold">{make.name} {isOtherModel ? data.modelOther : (model?.name ?? '')}</strong>
              </span>
              <button type="button" onClick={() => flow.goTo('marke')} className="inline-flex min-h-touch items-center text-small font-semibold text-accent hover:underline">
                Ändern
              </button>
            </p>
          )}
          {/* Generation nur bei Reihen, die welche tragen (A-047); sonst bleibt es beim Baujahr. */}
          {generationen.length > 0 && (
            <div className="sm:col-span-2">
              <Field label="Generation (freiwillig)" hint="Mit bekanntem Bauzeitraum grenzt sie die Jahre ein. Quelle der Generationen: Wikidata (CC0).">
                {({ id, describedBy }) => (
                  <Select
                    id={id}
                    aria-describedby={describedBy}
                    value={data.generation}
                    onChange={(event) => flow.update({ generation: event.target.value, year: '' })}
                  >
                    <option value="">Weiß ich nicht</option>
                    {generationen.map((g) => (
                      <option key={g.bezeichnung} value={g.bezeichnung}>
                        {generationText(g)}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            </div>
          )}
          <Field
            label="Jahr"
            required
            info={{
              title: 'Wo Sie das Jahr finden',
              body:
                'Das Datum der Erstzulassung steht in der Zulassungsbescheinigung Teil I unter Feld B. '
                + 'Wenn Sie unsicher sind, nehmen Sie das Baujahr – wir gleichen es mit Ihren Fotos ab.',
            }}
          >
            {({ id, describedBy, invalid }) => (
              <Select
                id={id}
                aria-describedby={describedBy}
                invalid={invalid}
                className="tabular-nums"
                value={data.year}
                onChange={(event) => flow.set('year', event.target.value)}
              >
                <option value="">Bitte wählen</option>
                {/* Baujahr Pflicht oder ausdrücklich „weiß ich nicht“ (B28-AUTO-01); wir gleichen es mit den Unterlagen ab. */}
                <option value={BAUJAHR_UNBEKANNT}>Weiß ich nicht</option>
                {years.map((year) => (
                  <option key={year} value={String(year)}>
                    {year}
                  </option>
                ))}
              </Select>
            )}
          </Field>

          <Field
            label="Monat der Erstzulassung (freiwillig)"
            hint="Hilfreich, wenn die Schlüsseltechnik innerhalb eines Jahres gewechselt hat."
          >
            {({ id, describedBy }) => (
              <Select
                id={id}
                aria-describedby={describedBy}
                value={data.registrationMonth}
                onChange={(event) => flow.set('registrationMonth', event.target.value)}
              >
                <option value="">Keine Angabe</option>
                {months.map((month) => (
                  <option key={month.value} value={month.value}>
                    {month.label}
                  </option>
                ))}
              </Select>
            )}
          </Field>

          {/* Älter als das gepflegte Modell (FZ-24): kein Online-Preis, darum die Anfrage ohne Preis; Preise bleiben unberührt (G9). */}
          {model && make && (
            <p className="text-small text-foreground-muted sm:col-span-2">
              Ihr Fahrzeug ist älter als Baujahr {model.yearFrom}? Dafür nennen wir online keinen Preis.{' '}
              <Link
                href={anfrageHref({ marke: reihe?.marke ?? make.name, reihe: reihe?.reihe ?? model.name })}
                className="font-semibold text-accent hover:underline"
              >
                Fahrzeug ohne Online-Preis anfragen
              </Link>
            </p>
          )}

          {model?.notes && (
            <Alert tone="info" title="Hinweis zu diesem Modell" className="sm:col-span-2">
              {model.notes}
            </Alert>
          )}
        </div>
      )}

      {/* 4 – Freiwillige Fahrzeugdaten */}
      {flow.step.id === 'fahrzeugdaten' && (
        <div className="space-y-5">
          {/* Motorisierung aus der Liste der Reihe (KBA FZ 2.2) mit Typschlüssel, sonst frei (FA-FAHRZEUGDB). */}
          <MotorisierungAuswahl
            key={reiheFuerMotor ?? 'ohne-reihe'}
            reiheId={reiheFuerMotor}
            wahl={{ motor: data.motor, typschluessel: data.typschluessel, angabe: data.engine }}
            onWahl={(wahl: MotorWahl) => flow.update({ motor: wahl.motor, typschluessel: wahl.typschluessel, engine: wahl.angabe })}
          />

          <Field
            label="Fahrgestellnummer / FIN (freiwillig)"
            info={VIN_INFO}
            hint="17 Zeichen, ohne Leerzeichen. Sie können das Feld auch leer lassen."
            error={
              data.vin.trim() !== '' && !VIN_PATTERN.test(data.vin.trim())
                ? 'Die Fahrgestellnummer besteht aus genau 17 Zeichen (Buchstaben und Ziffern, ohne I, O und Q).'
                : undefined
            }
          >
            {({ id, describedBy, invalid }) => (
              <TextInput
                id={id}
                aria-describedby={describedBy}
                invalid={invalid}
                value={data.vin}
                onChange={(event) => flow.set('vin', event.target.value.toUpperCase())}
                maxLength={17}
                inputMode="text"
                autoComplete="off"
                spellCheck={false}
              />
            )}
          </Field>

          <Alert tone="legal" title="Zur Fahrgestellnummer">
            <p>
              Die Fahrgestellnummer ist ein personenbezogenes Datum, weil sie sich einem Fahrzeug und
              damit seiner Halterin oder seinem Halter zuordnen lässt. Wir verwenden sie
              ausschließlich zur technischen Zuordnung des Schlüssels innerhalb dieses Vorgangs und
              geben sie nicht zu anderen Zwecken weiter. Die Angabe ist freiwillig – ohne sie können
              wir Ihren Auftrag ebenfalls bearbeiten.
            </p>
          </Alert>
        </div>
      )}

      {/* 5 – Schlüsselart */}
      {flow.step.id === 'schluesselart' && (
        <div className="space-y-4">
          {keyKinds.length === 0 && (
            <Alert tone="warning" title="Für dieses Modell ist noch keine Schlüsselart hinterlegt">
              Bitte gehen Sie einen Schritt zurück und wählen Sie ein anderes Modell, oder schildern
              Sie uns Ihren Fall über die allgemeine Anfrage.
            </Alert>
          )}
          <div className="grid gap-2 sm:grid-cols-2">
            {keyKinds.map((kind) => (
              <OptionCard
                key={kind}
                name="schluesselart"
                value={kind}
                checked={data.keyKind === kind}
                onSelect={selectKeyKind}
                title={KEY_KIND_OPTIONS[kind].label}
                description={KEY_KIND_OPTIONS[kind].description}
                info={schluesselartHinweis(kind, bildstellen)}
                bildLage="oben"
                bild={<SchluesselartZeichnung art={kind} />}
              />
            ))}
          </div>
          <p className="text-small leading-relaxed text-foreground-subtle">
            Unsicher? Wählen Sie die Art, die am ehesten passt. Anhand Ihrer Fotos prüfen wir das
            und melden uns, falls etwas anderes verbaut ist.
          </p>
        </div>
      )}

      {/* 6 – Vorhandene Schlüssel */}
      {flow.step.id === 'vorhandene-schluessel' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <p className="text-small font-semibold text-foreground">Funktionierende Schlüssel</p>
            <InfoTip hint={WORKING_KEYS_INFO} />
          </div>
          <div className="grid gap-2">
            {WORKING_KEYS_OPTIONS.map((option) => (
              <OptionCard
                key={option.value}
                name="vorhandene-schluessel"
                value={String(option.value)}
                checked={data.workingKeys === option.value}
                onSelect={(value) => selectWorkingKeys(Number(value))}
                title={option.label}
                description={option.description}
              />
            ))}
          </div>
        </div>
      )}

      {/* 7 – Leistung */}
      {flow.step.id === 'leistung' && (
        <div className="space-y-4">
          {matchingServices.length === 0 ? (
            <Alert tone="warning" title="Zu dieser Schlüsselart ist keine Leistung hinterlegt">
              Bitte gehen Sie zurück und prüfen Sie die Schlüsselart, oder schildern Sie uns Ihren
              Fall über die allgemeine Anfrage.
            </Alert>
          ) : (
            <div className="grid gap-2">
              {matchingServices.map((entry) => (
                <OptionCard
                  key={entry.id}
                  name="leistung"
                  value={entry.id}
                  checked={data.serviceId === entry.id}
                  onSelect={selectService}
                  title={entry.label}
                  description={entry.description}
                  info={serviceInfo(entry, model)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* 8 – Schlüsselfotos */}
      {flow.step.id === 'schluesselfotos' && (
        <div className="space-y-7">
          <HilfeBeiUnterlagen telefon={werkstatt?.telefon} erreichbarkeit={erreichbarkeit} />
          {tutorialHinweise?.fotos}
          {/* Totalverlust nur ausdrücklich bestätigt (FA-KERN-02): Ein defekter Schlüssel zählt als vorhanden. */}
          {data.workingKeys === 0 && (
            <OptionCard
              name="kein-schluessel"
              value="kein-schluessel"
              multiple
              checked={data.keinSchluesselMehr}
              onSelect={() => flow.set('keinSchluesselMehr', !data.keinSchluesselMehr)}
              title="Ich habe keinen Schlüssel mehr"
              description="Auch keinen defekten. Dann entfallen die Schlüsselfotos; der Fahrzeugschein bleibt Pflicht."
            />
          )}
          <Alert tone="info" title="So werden die Fotos brauchbar">
            <ul className="space-y-1">
              <li>Drei Aufnahmen: Vorderseite, Rückseite, Spitze beziehungsweise Profil von vorne.</li>
              <li>Beschriftungen und Prägungen müssen lesbar sein.</li>
              <li>Legen Sie den Schlüssel auf einen einfarbigen, hellen Untergrund.</li>
              <li>Fotografieren Sie senkrecht von oben, ohne Blitz und ohne Schatten.</li>
              <li>Der Schlüssel sollte das Bild möglichst ausfüllen und scharf sein.</li>
            </ul>
          </Alert>

          {KEY_PHOTO_SLOTS.map((slot) => (
            <PhotoUpload
              category="schluesselfoto"
              steckplatz={slot.steckplatz}
              key={slot.id}
              id={`schluessel-${slot.id}`}
              label={fotosFreiwillig && slot.required ? `${slot.label} (freiwillig)` : slot.label}
              description={slot.description}
              example={slot.example}
              required={slot.required && !fotosFreiwillig}
              multiple={slot.id === 'detail'}
              maxFiles={slot.id === 'detail' ? 3 : 1}
              files={files[slot.id]}
              onChange={(next) => setSlotFiles(slot.id, next)}
            />
          ))}

          <Alert tone="legal" title="Was mit den Fotos geschieht">
            <p>
              Die Schlüsselfotos verwenden wir ausschließlich, um Bauform, Profil und Elektronik zu
              bestimmen und Ihren Auftrag auszuführen. Wir bewahren sie höchstens{' '}
              {retentionDays.keyPhotos} Tage nach dem Hochladen auf und löschen sie
              anschließend.
            </p>
          </Alert>
        </div>
      )}

      {/* 9 – Fahrzeugschein */}
      {flow.step.id === 'fahrzeugschein' && (
        <div className="space-y-6">
          <HilfeBeiUnterlagen telefon={werkstatt?.telefon} erreichbarkeit={erreichbarkeit} />
          {tutorialHinweise?.fahrzeugschein}
          <PhotoUpload
            category="fahrzeugschein"
            steckplatz="fahrzeugschein"
            id="fahrzeugschein"
            label="Zulassungsbescheinigung Teil I (Fahrzeugschein)"
            description="Als Foto oder als PDF. Bitte vollständig und lesbar, alle vier Ecken im Bild."
            example={REGISTRATION_EXAMPLE}
            required
            allowDocuments
            files={files.fahrzeugschein}
            onChange={(next) => setSlotFiles('fahrzeugschein', next)}
          />

          <Alert tone="nachweis" title="Zweck und Aufbewahrung">
            <p>
              Wir fertigen Fahrzeugschlüssel ausschließlich für Berechtigte. Die
              Zulassungsbescheinigung dient allein diesem Nachweis und der Zuordnung Ihres
              Fahrzeugs. Wir bewahren sie höchstens {retentionDays.vehicleRegistration} Tage nach
              dem Hochladen auf und löschen sie danach. Eine Weitergabe zu anderen Zwecken
              findet nicht statt.
            </p>
            <p className="mt-2">
              Angaben, die für diesen Zweck nicht nötig sind, dürfen Sie vor dem Hochladen
              unkenntlich machen.
            </p>
          </Alert>

          <OptionCard
            name="berechtigung"
            value="bestaetigt"
            multiple
            checked={data.entitlementConfirmed}
            onSelect={() => flow.set('entitlementConfirmed', !data.entitlementConfirmed)}
            title="Ich bin berechtigt, für dieses Fahrzeug einen Schlüssel anfertigen zu lassen."
            description="Halterin, Halter oder von ihnen beauftragt. Den Nachweis können wir beim Termin erneut sehen wollen."
          />
        </div>
      )}

      {/* 10 – Kontaktdaten */}
      {flow.step.id === 'kontakt' && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Anrede (freiwillig)">
              {({ id, describedBy }) => (
                <Select
                  id={id}
                  aria-describedby={describedBy}
                  value={data.salutation}
                  onChange={(event) => flow.set('salutation', event.target.value)}
                >
                  <option value="">Keine Angabe</option>
                  <option value="Frau">Frau</option>
                  <option value="Herr">Herr</option>
                </Select>
              )}
            </Field>

            <Field label="Firma (freiwillig)">
              {({ id, describedBy }) => (
                <TextInput
                  id={id}
                  aria-describedby={describedBy}
                  value={data.company}
                  onChange={(event) => flow.set('company', event.target.value)}
                  autoComplete="organization"
                />
              )}
            </Field>

            <Field label="Vorname" required>
              {({ id, describedBy, invalid }) => (
                <TextInput
                  id={id}
                  aria-describedby={describedBy}
                  invalid={invalid}
                  value={data.firstName}
                  onChange={(event) => flow.set('firstName', event.target.value)}
                  autoComplete="given-name"
                />
              )}
            </Field>

            <Field label="Nachname" required>
              {({ id, describedBy, invalid }) => (
                <TextInput
                  id={id}
                  aria-describedby={describedBy}
                  invalid={invalid}
                  value={data.lastName}
                  onChange={(event) => flow.set('lastName', event.target.value)}
                  autoComplete="family-name"
                />
              )}
            </Field>

            <Field
              label="E-Mail-Adresse"
              required
              hint="An diese Adresse geht die Bestätigung mit Ihrer Vorgangsnummer."
              error={
                data.email.trim() !== '' && !EMAIL_PATTERN.test(data.email.trim())
                  ? 'Bitte prüfen Sie die E-Mail-Adresse.'
                  : undefined
              }
            >
              {({ id, describedBy, invalid }) => (
                <TextInput
                  id={id}
                  type="email"
                  aria-describedby={describedBy}
                  invalid={invalid}
                  value={data.email}
                  onChange={(event) => flow.set('email', event.target.value)}
                  autoComplete="email"
                  inputMode="email"
                />
              )}
            </Field>

            <Field label="Telefonnummer" required hint="Für Rückfragen zu Ihrem Fahrzeug oder zum Termin.">
              {({ id, describedBy, invalid }) => (
                <TextInput
                  id={id}
                  type="tel"
                  aria-describedby={describedBy}
                  invalid={invalid}
                  value={data.phone}
                  onChange={(event) => flow.set('phone', event.target.value)}
                  autoComplete="tel"
                  inputMode="tel"
                />
              )}
            </Field>

            <Field label="Straße und Hausnummer (freiwillig)" className="sm:col-span-2">
              {({ id, describedBy }) => (
                <TextInput
                  id={id}
                  aria-describedby={describedBy}
                  value={data.street}
                  onChange={(event) => flow.set('street', event.target.value)}
                  autoComplete="street-address"
                />
              )}
            </Field>

            <div className="grid grid-cols-3 gap-4 sm:col-span-2">
              <Field
                label="Postleitzahl"
                required
                error={
                  data.postalCode.trim() !== '' && !POSTAL_PATTERN.test(data.postalCode.trim())
                    ? 'Bitte geben Sie eine gültige Postleitzahl ein.'
                    : undefined
                }
              >
                {({ id, describedBy, invalid }) => (
                  <TextInput
                    id={id}
                    aria-describedby={describedBy}
                    invalid={invalid}
                    value={data.postalCode}
                    onChange={(event) => flow.set('postalCode', event.target.value)}
                    autoComplete="postal-code"
                    inputMode="numeric"
                    maxLength={5}
                  />
                )}
              </Field>

              <Field label="Ort" required className="col-span-2">
                {({ id, describedBy, invalid }) => (
                  <TextInput
                    id={id}
                    aria-describedby={describedBy}
                    invalid={invalid}
                    value={data.city}
                    onChange={(event) => flow.set('city', event.target.value)}
                    autoComplete="address-level2"
                  />
                )}
              </Field>
            </div>

            {/* Erg. Leitfaden §1: Schwerpunkt Wetzlar – Kunden von außerhalb reisen an. */}
            {/* Bietet der Server einen Partnerbetrieb an (FA-KERN-03), stimmt „Termine nur in der Werkstatt“ nicht. */}
            {ausserhalbDerRegion(data.postalCode, data.country, eigenbereich) && !standorte?.standorte.some((s) => s.standort === 'partner') && (
              <Alert tone="info" title="Termin in unserer Werkstatt" className="sm:col-span-2">
                {ausserhalbHinweis(werkstatt?.standort?.city)}
              </Alert>
            )}

            <Field
              label="Land"
              required
              info={{
                title: 'Wozu wir die Anschrift brauchen',
                body:
                  'Termine finden in unserer Werkstatt statt. Ein Einsatz bei Ihnen ist nur nach '
                  + 'individueller Prüfung möglich – dafür brauchen wir mindestens Postleitzahl und Ort.',
              }}
            >
              {({ id, describedBy, invalid }) => (
                <Select
                  id={id}
                  aria-describedby={describedBy}
                  invalid={invalid}
                  value={data.country}
                  onChange={(event) => flow.set('country', event.target.value)}
                >
                  {COUNTRIES.map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
          </div>

          <Field
            label="Kurze Beschreibung Ihres Anliegens"
            required
            hint={`Ein Satz genügt, zum Beispiel: Zweitschlüssel gewünscht, der Funkschlüssel klemmt. Mindestens ${BESCHREIBUNG_MIN} Zeichen.`}
          >
            {({ id, describedBy, invalid }) => (
              <TextArea
                id={id}
                aria-describedby={describedBy}
                invalid={invalid}
                value={data.note}
                onChange={(event) => flow.set('note', event.target.value)}
              />
            )}
          </Field>
        </div>
      )}

      {/* 11 – Absenden: kostenlos und unverbindlich, Preis nur zur Orientierung (B28-AUTO-01) */}
      {flow.step.id === 'absenden' && (
        <div className="space-y-6">
          <Card variant="outline" className="rounded-none border-x-0">
            <CardBody className="px-0 md:px-0">
              <p className="text-small leading-relaxed text-foreground">
                <span className="mb-1 block text-caption font-semibold text-foreground-muted">Ihre Anfrage</span>
                {make?.name} {modelName}, Baujahr <span className="tabular-nums">{baujahrText(data.year)}</span>,{' '}
                {data.keyKind ? KEY_KIND_OPTIONS[data.keyKind as KeyKind].label : ''},{' '}
                {service?.label}.
              </p>
            </CardBody>
          </Card>

          <div className="space-y-2">
            <p className="text-caption font-semibold text-foreground-muted">Preis zur Orientierung</p>
            {quoteLoading && (
              <p className="flex items-center gap-2 text-body text-foreground-muted" role="status">
                <GlyphLaden size={17} className="animate-spin ruhig:animate-none" />
                Der Preis zur Orientierung wird ermittelt …
              </p>
            )}
            {!quoteLoading && quote && orientierungText(quote) && (
              <p className="text-title-sm font-semibold tabular-nums text-foreground">{orientierungText(quote)}</p>
            )}
            {!quoteLoading && (!quote || !orientierungText(quote)) && (
              <p className="text-body text-foreground">Für Ihren Fall nennen wir den Preis nach der Prüfung.</p>
            )}
            {!quoteLoading && quote?.note && (
              <p className="max-w-measure text-small leading-relaxed text-foreground-muted">{quote.note}</p>
            )}
            <p className="max-w-measure text-small leading-relaxed text-foreground-muted">
              {ORIENTIERUNG_HINWEIS} Der Preis aus unserer Liste ist keine Zusage.
            </p>
            {!quoteLoading && quoteError && (
              <p className="text-small text-foreground-muted">{quoteError} Sie können die Anfrage trotzdem absenden.</p>
            )}
          </div>

          <div role="note" className="flex items-start gap-2 rounded-karte bg-surface-muted p-5 text-small leading-relaxed text-foreground-muted sm:p-6">
            <GlyphWaage size={16} className="mt-0.5 shrink-0" />
            <div className="min-w-0">
              <p className="font-semibold text-foreground">{ANFRAGE_KOSTENLOS}</p>
              <p className="mt-1">{OHNE_TERMIN_OHNE_ZAHLUNG} {ANFRAGE_WEITER} {ERST_MIT_BUCHUNG}</p>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-caption font-semibold text-foreground-muted">So geht es weiter</p>
            <ol className="space-y-3">
              {SCHRITTE_AUTOSCHLUESSEL_ANFRAGE.map((schritt) => (
                <li key={schritt.titel}>
                  <span className="block text-body font-semibold text-foreground">{schritt.titel}</span>
                  <span className="mt-0.5 block max-w-measure text-small leading-relaxed text-foreground-muted">{schritt.text}</span>
                </li>
              ))}
            </ol>
          </div>

        </div>
      )}

      {/* Preis und Ablauf sind kritische Stellen: Telefon und Rückruf (FA Abschnitt 26, FA-QA-02). */}
      {flow.step.id === 'absenden' && (
        <HilfeBlock
          hilfe={hilfe}
          stelle="preis"
          titel="Fragen zu Preis oder Ablauf?"
          satz="Wir erklären Ihnen Preis und Ablauf gern am Telefon, bevor Sie anfragen."
          className="mt-8"
        />
      )}
    </FlowShell>
  );
}

function isContactComplete(data: AssistentData): boolean {
  return (
    data.firstName.trim().length >= 2 &&
    data.lastName.trim().length >= 2 &&
    EMAIL_PATTERN.test(data.email.trim()) &&
    data.phone.trim().length >= 6 &&
    POSTAL_PATTERN.test(data.postalCode.trim()) &&
    data.city.trim().length >= 2 &&
    data.country.trim().length > 0 &&
    beschreibungGueltig(data.note)
  );
}

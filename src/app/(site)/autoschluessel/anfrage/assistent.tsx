'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';

import type { CarKeyService, Erreichbarkeit, ImageSlot, InfoHint, KeyKind, OwnArea, SummarySection, UploadRef, VehicleMake } from '@/lib/types';
import { clearFlow, useFlow, type FlowStep } from '@/lib/flow/use-flow';
import { fetchTerminstandorte, type StandorteResponse } from '@/lib/actions/booking';
import { AUTOSCHLUESSEL_ANFRAGE_QUELLE, BAUJAHR_UNBEKANNT } from '@/lib/autoschluessel-anfrage';
import { submitRecord } from '@/lib/actions/records';
import { aktionMelden } from '@/lib/statistik';
import { Alert } from '@/components/ui/alert';
import { InfoTip } from '@/components/ui/info-tip';
import { mitFoto, type Bildstellenfotos } from '@/components/ui/bildstelle';
import { FlowShell } from '@/components/flow/flow-shell';
import { FeldFehler, feldFokussieren } from '@/components/forms/feld-fehler';
import { useFormularSchutz } from '@/components/forms/formular-schutz';
import { Field } from '@/components/forms/field';
import { TextInput } from '@/components/forms/controls';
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
} from '@/components/autoschluessel/optionen';
import { useKatalog, type FahrzeugWahl } from '@/components/autoschluessel/fahrzeug-suche';
import { anfrageHref, fahrzeugZiel, KATALOG_QUELLE, markenZuordnung, reihenJeBestandsmarke, type KatalogEintrag } from '@/components/autoschluessel/fahrzeug-ziel';
import { MotorisierungAuswahl, type MotorWahl } from '@/components/fahrzeug-auswahl/auswahl';
import { jahreFuerReihe, jahreZurAuswahl } from '@/lib/fahrzeuge/auswahl';
import { FahrzeugNichtGefunden } from '@/components/fahrzeug-anfrage/nicht-gefunden';
import { AnfrageBestaetigung } from '@/components/autoschluessel/anfrage-bestaetigung';
import { SchluesselartZeichnung } from '@/components/visual/schluesselart-zeichnung';
import { WerkstattZeile, type WerkstattAngaben } from '@/components/vertrauen/werkstatt-zeile';
import { ausserhalbDerRegion, ausserhalbHinweis } from '@/lib/terminort';
import { HilfeBeiUnterlagen } from './hilfe-unterlagen';
import { leistungenFuer, vorgewaehlteLeistung, type AndererWeg } from './leistung-vorwahl';
import { SchrittAbsenden } from './schritt-absenden';
import { SchrittBaujahr } from './schritt-baujahr';
import { SchrittFahrzeug } from './schritt-fahrzeug';
import { fehltSatz, kontaktFehler, schrittFehler, type SchrittFehler } from './schritt-fehler';
import { SchrittKontakt } from './schritt-kontakt';
import { SchrittLeistung } from './schritt-leistung';
import { SchrittModell } from './schritt-modell';
import { SchrittSchluesselfotos } from './schritt-schluesselfotos';
import { COUNTRIES, OTHER_MODEL, STEPS, type AssistentData } from './schritte';
import {
  NACHREICHEN_WEG,
  OHNE_NACHWEIS_KEIN_SCHLUESSEL,
  fehlendeFotosSatz,
  reichtNach,
  schluesselfotosFreiwillig,
  unterlagenFehler,
  unterlagenSchrittErfuellt,
  unterlagenUploadGescheitert,
  type UploadSlotId,
} from './unterlagen-pruefung';
import { anfrageZusammenfassung } from './zusammenfassung';

/* ==========================================================================
   Autoschlüssel – kostenlose Anfrage in drei Etappen mit elf Schritten (B28-AUTO-01)
   Prozessart: geführte Anfrage. Kein Termin, keine Zahlung, keine Zustimmung zu
   Zahlungsbedingungen: Das Team prüft die Anfrage und schickt den verbindlichen
   Preis mit einem persönlichen Link; erst dort bucht der Kunde Termin und
   Anzahlung (/autoschluessel/termin-buchen/[id]).
   Der Weg nennt keinen Preis (REQ-10): Es steht „Auf Anfrage“ da, den Preis nennt
   erst die Freigabe. Alle Fahrzeug- und Leistungsdaten kommen aus der Datenschicht.
   „Weiter“ ist nie stumm gesperrt (REQ-08): Mit Lücken zeigt der Klick die Meldungen
   am Feld. Die Schritte mit viel Inhalt liegen in schritt-*.tsx, die Regeln daneben.
   ========================================================================== */

const FLOW_ID = 'autoschluessel-anfrage';
/** Erhöhen, sobald sich AssistentData ändert – alte Zwischenstände verfallen. */
const FLOW_VERSION = 6;

/** „Fahrzeug nicht gefunden?“: Anfrage mit Fahrzeugschein, drei Schlüsselfotos und Beschreibung (FA-KERN-02B). */
const ANFRAGE_OHNE_MARKE = anfrageHref();

/** Hinweis im Fotoschritt, wenn kein funktionierender Schlüssel mehr da ist (noch nicht bestätigt). */
const HINWEIS_OHNE_SCHLUESSEL =
  'Ist noch ein Schlüssel da, auch ein defekter, fotografieren Sie ihn bitte. Ist keiner mehr da, '
  + 'bestätigen Sie das unten.';

/** Hinweis im Fotoschritt nach der Bestätigung „Ich habe keinen Schlüssel mehr“. */
const HINWEIS_KEIN_SCHLUESSEL_BESTAETIGT =
  'Sie haben bestätigt, dass kein Schlüssel mehr da ist. Die Fotos sind dann freiwillig.';

/** Schlüssel für die Terminstandorte: Postleitzahl, Land und Leistung. */
function standorteKeyOf(data: AssistentData): string {
  return [data.postalCode.trim(), data.country, data.serviceId].join('|');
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
  /** Alter Link mit einer Leistung, die eine eigene Seite hat (`?leistung=fahrzeugoeffnung`): Hinweis dorthin (REQ-04). */
  andererWeg?: AndererWeg | null;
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
  andererWeg,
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
      unterlagenNachreichen: false,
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

  /* Terminstandorte (FA-KERN-03) hängen an Postleitzahl, Land und Leistung; der Server ermittelt sie. */
  const [standorteResult, setStandorteResult] = useState<{ key: string; daten: StandorteResponse } | null>(null);

  const [submitting, setSubmitting] = useState(false);
  // Mit `schritt` fehlt dort noch etwas: Die Meldung entfällt, sobald er erfüllt ist.
  const [submitError, setSubmitError] = useState<{ text: string; schritt?: string } | null>(null);
  // Erster wählbarer Treffer der Fahrzeugsuche: „Weiter“ übernimmt ihn (A-025)
  const [vorschlag, setVorschlag] = useState<FahrzeugWahl | null>(null);
  // „Weiter“ mit Lücken geklickt (REQ-08): In diesem Schritt stehen die Meldungen am Feld, `feld` bekommt den Fokus.
  const [geprueft, setGeprueft] = useState<{ schritt: string; feld?: string } | null>(null);
  useEffect(() => {
    if (geprueft?.feld) feldFokussieren(geprueft.feld);
  }, [geprueft]);
  const [done, setDone] = useState<{ reference: string; summary: SummarySection[]; notices: string[] } | null>(null);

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
    () => leistungenFuer(services, data.keyKind, data.workingKeys),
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
    if (stepId === 'schluesselfotos' || stepId === 'fahrzeugschein') {
      return unterlagenSchrittErfuellt(stepId, current, dateien);
    }
    return schrittFehler(stepId, current).length === 0;
  }

  /** Lücken eines Schritts in der Reihenfolge der Felder; leer, wenn er erfüllt ist. */
  function fehlerIm(stepId: string, dateien: Record<UploadSlotId, PickedFile[]> = files): SchrittFehler[] {
    return stepId === 'schluesselfotos' || stepId === 'fahrzeugschein' ? unterlagenFehler(stepId, data, dateien) : schrittFehler(stepId, data);
  }

  /** Satz in der Leiste: was im Schritt noch fehlt. */
  function blockedHint(stepId: string, dateien: Record<UploadSlotId, PickedFile[]> = files): string {
    const fehler = fehlerIm(stepId, dateien);
    // Ein gescheiterter Upload zählt nicht als Datei; der Hinweis sagt dann, warum (FA-QA-01-UPLOAD).
    if (stepId === 'schluesselfotos') {
      return mitUploadHinweis(fehlendeFotosSatz(fehler, data.workingKeys), unterlagenUploadGescheitert(stepId, data, dateien));
    }
    if (stepId === 'fahrzeugschein') {
      return mitUploadHinweis(fehltSatz(fehler), unterlagenUploadGescheitert(stepId, data, dateien));
    }
    return fehltSatz(fehler);
  }

  /** „Weiter“ mit Lücken: Meldungen am Feld zeigen und den Fokus auf das erste setzen, statt den Knopf zu sperren. */
  function lueckenZeigen() {
    setGeprueft({ schritt: flow.step.id, feld: fehlerIm(flow.step.id)[0]?.feld });
  }

  const pruefungGezeigt = geprueft?.schritt === flow.step.id;
  /** Meldung am Feld, sobald „Weiter“ mit Lücken geklickt wurde. */
  const fehlerZu = (feld: string) => (pruefungGezeigt ? fehlerIm(flow.step.id).find((f) => f.feld === feld)?.text : undefined);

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
      // Leistung aus der Adresse (etwa von der Seite Schlüsselverlust), wenn sie zur Art passt (FA-05-09).
      serviceId: vorgewaehlteLeistung(preselect.serviceId ?? '', services, kind as KeyKind, data.workingKeys),
    });
  }

  function selectService(id: string) {
    flow.update({ serviceId: id });
  }

  function selectWorkingKeys(value: number) {
    // Totalverlust gilt nur bei 0 funktionierenden Schlüsseln (FA-KERN-02).
    // Eine Leistung, die zur neuen Zahl nicht mehr passt (Zweitschlüssel ohne Vorlage, Ersatz bei Verlust trotz
    // funktionierendem Schlüssel), entfällt; bleibt nur eine übrig, ist sie gewählt (REQ-05).
    const serviceId = vorgewaehlteLeistung(data.serviceId, services, data.keyKind, value) || (data.keyKind ? '' : data.serviceId);
    flow.update({ workingKeys: value, keinSchluesselMehr: value === 0 && data.keinSchluesselMehr, serviceId });
  }

  function setSlotFiles(slot: UploadSlotId, next: PickedFile[]) {
    setFiles((prev) => ({ ...prev, [slot]: next }));
  }

  /* ---------- Terminstandorte laden (FA-KERN-03) ------------------------- */

  /* Nur für den Hinweis im Kontaktschritt: Termine in der Werkstatt, außer der Server bietet einen
     Partnerbetrieb an. Den Terminort wählt der Kunde erst bei der Buchung nach der Freigabe. */
  const standorteKey = standorteKeyOf(data);
  const standorte = standorteFor(data);
  const kontaktVollstaendig = kontaktFehler(data).length === 0;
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

  function buildUploads(ohneSchein: boolean): Array<Omit<UploadRef, 'id' | 'uploadedAt'>> {
    const result: Array<Omit<UploadRef, 'id' | 'uploadedAt'>> = [];
    // Jede Datei mit ihrem Steckplatz (FA-KERN-02); der Server prüft die drei Pflichtaufnahmen daran.
    for (const slot of KEY_PHOTO_SLOTS) {
      for (const file of files[slot.id]) {
        result.push(alsUpload(file, 'schluesselfoto', slot.steckplatz));
      }
    }
    // Wer nachreicht, hat höchstens einen gescheiterten Upload im Feld; er zählt nicht als Nachweis.
    for (const file of ohneSchein ? [] : files.fahrzeugschein) {
      result.push(alsUpload(file, 'fahrzeugschein', 'fahrzeugschein'));
    }
    return result;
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
      setSubmitError({
        text: `Bitte ergänzen Sie zuerst den Schritt „${incomplete.title}“. ${blockedHint(incomplete.id, dateienJetzt)}`,
        schritt: incomplete.id,
      });
      setGeprueft({ schritt: incomplete.id });
      flow.goTo(incomplete.id);
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    // Nachgereicht wird nur, was nach dem Warten auf die Uploads wirklich fehlt (REQ-08).
    const nachreichen = reichtNach(data, dateienJetzt);
    const summary = anfrageZusammenfassung({
      data,
      marke: make?.name,
      modell: modelName,
      modellFrei: isOtherModel,
      monat: months.find((m) => m.value === data.registrationMonth)?.label,
      leistung: service,
      model,
      anzahlFotos: KEY_PHOTO_SLOTS.reduce((sum, slot) => sum + files[slot.id].length, 0),
      anzahlScheine: files.fahrzeugschein.length,
      fotosFreiwillig,
      reichtNach: nachreichen,
    });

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
          ...(nachreichen ? { unterlagenNachreichen: true } : {}),
        },
        summary,
        uploads: buildUploads(nachreichen),
        // Der Server prüft Fahrzeug und Leistung gegen die Stammdaten.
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
          notices: nachreichen ? [`${NACHREICHEN_WEG} ${OHNE_NACHWEIS_KEIN_SCHLUESSEL}`, ...result.notices] : result.notices,
        });
        clearFlow(FLOW_ID);
      } else {
        setSubmitError({ text: result.error ?? 'Ihre Anfrage konnte nicht gespeichert werden. Bitte versuchen Sie es erneut.' });
      }
    } catch {
      setSubmitError({ text: 'Ihre Anfrage konnte nicht gespeichert werden. Bitte versuchen Sie es erneut.' });
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return <AnfrageBestaetigung reference={done.reference} summary={done.summary} notices={done.notices} />;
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
  const fahrzeugName = `${make?.name ?? ''} ${modelName}`.trim();
  const absendeFehler = submitError && !(submitError.schritt && isStepComplete(data, submitError.schritt)) ? submitError.text : null;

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
        flow.canContinue
          ? null
          : flow.step.id === 'marke' && vorschlag
            ? { hinweis: `Weiter mit ${vorschlag.ziel.name}`, onWeiter: () => fahrzeugGewaehlt(vorschlag) }
            : { hinweis: blockedHint(flow.step.id), onWeiter: lueckenZeigen }
      }
      raster="seite"
      schutz={schutz}
      abschlussHinweis={
        werkstatt?.standort && (
          <WerkstattZeile standort={werkstatt.standort} telefon={werkstatt.telefon} />
        )
      }
    >
      {absendeFehler && <AbsendeFehler fehler={absendeFehler} hilfe={hilfe} className="mb-5" />}

      {/* Alter Link auf eine Leistung mit eigener Seite (REQ-04): sichtbar beim Einstieg, auch in einem geladenen Zwischenstand. */}
      {andererWeg && (flow.step.id === 'marke' || flow.restored) && (
        <Alert tone="info" title={andererWeg.titel} className="mb-5">
          <p>{andererWeg.text}</p>
          <Link href={andererWeg.href} className="inline-flex min-h-touch items-center font-semibold text-accent underline">
            {andererWeg.label}
          </Link>
        </Alert>
      )}

      {/* 1 – Marke */}
      {flow.step.id === 'marke' && (
        <div className="space-y-6">
          <SchrittFahrzeug
            makes={makes}
            makeSlug={data.makeSlug}
            onMarke={selectMake}
            modellZahl={modellZahl}
            ausLink={vorwahl && data.reiheId === vorwahl.eintrag.id ? vorwahl : undefined}
            onFahrzeug={fahrzeugGewaehlt}
            onVorschlag={setVorschlag}
            katalogAdresse={katalogAdresse}
            katalog={{ katalog: katalogStand.katalog, status: katalogStand.status, laden: katalogLadenWennDa }}
            katalogMarken={katalogMarken}
            liste={{ marke: listenMarke, reihe: listenReihe, setMarke: setListenMarke, setReihe: setListenReihe }}
            fehler={fehlerZu('marke')}
          />
          {/* Fester Block am Ende des Fahrzeugschritts (FA-KERN-02B): Fahrzeug nicht gefunden, mit Telefon. */}
          <FahrzeugNichtGefunden href={ANFRAGE_OHNE_MARKE} telefon={werkstatt?.telefon} erreichbarkeit={erreichbarkeit} />
          {/* Quelle des Katalogs am Ende des Schritts statt im Arbeitsfluss (A-025, MA-17) */}
          {katalogAdresse && <p className="text-caption text-foreground-muted">{KATALOG_QUELLE}</p>}
        </div>
      )}

      {/* 2 – Modell */}
      {flow.step.id === 'modell' && make && (
        <SchrittModell
          make={make}
          modelSlug={data.modelSlug}
          onModell={selectModel}
          ausListe={modellAusListe}
          reihen={modellReihen}
          reihe={reihe}
          katalogStatus={katalogStand.status}
          onReihe={modellReiheGewaehlt}
          freiesModell={freiesModell}
          bezeichnung={data.modelOther}
          onBezeichnung={(text) => flow.set('modelOther', text)}
          fehlerZu={fehlerZu}
        />
      )}

      {/* 3 – Baujahr / Erstzulassung */}
      {flow.step.id === 'baujahr' && (
        <SchrittBaujahr
          data={data}
          onAendern={flow.update}
          fahrzeug={fahrzeugName}
          onFahrzeugAendern={() => flow.goTo('marke')}
          generationen={generationen}
          years={years}
          months={months}
          model={model}
          aeltereHref={anfrageHref({ marke: reihe?.marke ?? make?.name ?? '', reihe: reihe?.reihe ?? model?.name })}
          fehlerZu={fehlerZu}
        />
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
            error={fehlerZu('fin')}
          >
            {({ id, describedBy, invalid }) => (
              <TextInput
                id={id}
                data-feld="fin"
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
          <FeldFehler text={fehlerZu('schluesselart')} />
          <div data-feld="schluesselart" className="grid gap-2 sm:grid-cols-2">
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
          <FeldFehler text={fehlerZu('vorhandene-schluessel')} />
          <div data-feld="vorhandene-schluessel" className="grid gap-2">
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
        <SchrittLeistung
          auswahl={matchingServices}
          gewaehlt={data.serviceId}
          onWahl={selectService}
          model={model}
          workingKeys={data.workingKeys}
          fehler={fehlerZu('leistung')}
        />
      )}

      {/* 8 – Schlüsselfotos */}
      {flow.step.id === 'schluesselfotos' && (
        <div className="space-y-7">
          <HilfeBeiUnterlagen telefon={werkstatt?.telefon} erreichbarkeit={erreichbarkeit} />
          {tutorialHinweise?.fotos}
          <SchrittSchluesselfotos
            dateien={files}
            onDateien={setSlotFiles}
            ohneSchluessel={data.workingKeys === 0}
            keinSchluesselMehr={data.keinSchluesselMehr}
            onKeinSchluesselMehr={() => flow.set('keinSchluesselMehr', !data.keinSchluesselMehr)}
            freiwillig={fotosFreiwillig}
            aufbewahrungTage={retentionDays.keyPhotos}
            fehlerZu={fehlerZu}
          />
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
            required={!data.unterlagenNachreichen}
            allowDocuments
            files={files.fahrzeugschein}
            onChange={(next) => setSlotFiles('fahrzeugschein', next)}
            error={fehlerZu('fahrzeugschein')}
          />
          {/* Nachreichen (REQ-08): Die Anfrage geht ohne die Bescheinigung, die Fertigung nie (R13). */}
          <OptionCard
            name="nachreichen"
            value="nachreichen"
            multiple
            checked={data.unterlagenNachreichen}
            onSelect={() => flow.set('unterlagenNachreichen', !data.unterlagenNachreichen)}
            title="Ich reiche die Zulassungsbescheinigung nach"
            description={
              <>
                Sie können Ihre Anfrage trotzdem absenden. <strong className="font-semibold text-foreground">{OHNE_NACHWEIS_KEIN_SCHLUESSEL}</strong> {NACHREICHEN_WEG}
              </>
            }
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

          <div data-feld="berechtigung" className="space-y-3">
            <FeldFehler text={fehlerZu('berechtigung')} />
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
        </div>
      )}

      {/* 10 – Kontaktdaten */}
      {flow.step.id === 'kontakt' && (
        <SchrittKontakt
          data={data}
          onAendern={flow.update}
          geprueft={pruefungGezeigt}
          // Erg. Leitfaden §1: Schwerpunkt Wetzlar – Kunden von außerhalb reisen an. Bietet der Server einen
          // Partnerbetrieb an (FA-KERN-03), stimmt „Termine nur in der Werkstatt“ nicht.
          werkstattHinweis={
            ausserhalbDerRegion(data.postalCode, data.country, eigenbereich) && !standorte?.standorte.some((s) => s.standort === 'partner')
              ? ausserhalbHinweis(werkstatt?.standort?.city)
              : undefined
          }
        />
      )}

      {/* 11 – Absenden: kostenlos und unverbindlich, ohne Preis (B28-AUTO-01, REQ-10) */}
      {flow.step.id === 'absenden' && (
        <SchrittAbsenden data={data} fahrzeug={fahrzeugName} leistung={service?.label} reichtNach={reichtNach(data, files)} />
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

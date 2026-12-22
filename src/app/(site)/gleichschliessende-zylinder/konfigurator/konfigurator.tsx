'use client';

import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import type {
  CylinderCatalog,
  CylinderFormOption,
  CylinderLineItem,
  CylinderManufacturer,
  InfoHint,
  MediaImage,
  SummarySection,
} from '@/lib/types';
import {
  ERWEITERBAR_OPTION_ID,
  KURZMASS_MM,
  KURZMASS_OHNE_GEFAHRENFUNKTION,
  abusMitKurzmass,
  aktiveHersteller,
  herstellerFuehrtBauform,
  herstellerName,
  masseZurFunktion,
  measureOptions,
} from '@/lib/cylinder-rules';
import {
  HERSTELLER_ANGABE_SATZ,
  KEINE_HERSTELLER_VORGABE,
  dekodiere,
  herstellerModus,
  kodiere,
  passtInLink,
  preisSperreText,
  unbestaetigteInPosition,
  unbestaetigtePreise,
  type HerstellerSystem,
} from '@/lib/konfigurator';
import { priceCylinderOrder } from '@/lib/pricing';
import { formatCents, formatMillimeter } from '@/lib/format';
import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { clearFlow, useFlow, type FlowStep } from '@/lib/flow/use-flow';
import { useCartStore } from '@/lib/store/cart';
import { FlowShell } from '@/components/flow/flow-shell';
import { AufmassHinweis } from '@/components/forms/aufmass-hinweis';
import { Field } from '@/components/forms/field';
import { HilfeBlock, TelefonZumMass } from '@/components/forms/hilfe';
import type { HilfeKontakt } from '@/components/forms/hilfe-daten';
import { QuantityInput, Select } from '@/components/forms/controls';
import { OptionCard } from '@/components/forms/option-card';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { EntfernenKnopf } from '@/components/ui/entfernen-knopf';
/* KompaktBild statt ImagePlaceholder compact: gleiche Ausgabe (Foto oder Fach-Icon), aber ohne das Register
   aller Zeichnungs-Generatoren im Bündel des Konfigurators (FA-SEO-03B). */
import { KompaktBild } from '@/components/ui/bild-flaeche';
import { InfoTip } from '@/components/ui/info-tip';
import { SummaryList } from '@/components/layout/summary-list';
import { GlyphLineal } from '@/components/visual/glyphen/lineal';
import { GlyphPlus } from '@/components/visual/glyphen/plus';
import { GlyphWarnung } from '@/components/visual/glyphen/warnung';
import { ZylinderMassLive } from '@/components/visual/interaktiv/zylinder-mass-live';
import { MengenDialog, MengenHinweis, type MengenAnlass, type Sonderanfrage } from '@/components/zylindersystem/mengen-dialog';
import { VERSANDPARTNER_SATZ } from '@/lib/versand/versandpartner';

import {
  ALLGEMEINE_ANFRAGE,
  ANDERE_BAUFORM_ANFRAGE,
  SET_UEBLICH,
  abschlussAktion,
  abschlussKnopf,
  ausLink,
  auswahlZeilen,
  gewaehltesSystem,
  istStartzustand,
  masseRueckfragen,
  planZuPositionen,
  positionenZuPlan,
  zuEntwurf,
  zusammenfassungBereit,
  type Zusammenstellung,
} from './kern';
import { AbusKurzmass, AbusKurzmassHinweis, AnfrageWeg, BksPz88Verweis, HerstellerAngabeWahl } from './teile';

const FLOW_ID = 'zylinder-konfigurator';

/** Ohne Systeme aus der Stammliste: dieselbe leere Liste bei jedem Rendern. */
const KEINE_SYSTEME: HerstellerSystem[] = [];

/** Anzeige statt eines Betrags bei gesetztem Haken „Preis nicht bestätigt“ (FA-SHOP-04, R9). */
const PREIS_AUF_ANFRAGE = 'Preis auf Anfrage';

const STEPS: FlowStep[] = [
  {
    // Erscheint, wenn der Katalog Hersteller anbietet oder die Stammliste Systeme für gleichschließende Zylinder führt.
    id: 'hersteller',
    short: 'Hersteller',
    title: 'Hersteller wählen',
    hint: 'Alle Zylinder dieser Schließung kommen vom selben Hersteller.',
  },
  {
    id: 'zylinder',
    short: 'Zylinder',
    title: 'Zylinder zusammenstellen',
    hint: 'Legen Sie für jede Tür eine Position an. Bauform, Maße und Stückzahl bestimmen Sie je Position getrennt.',
  },
  {
    id: 'schluessel',
    short: 'Schlüssel',
    title: 'Gemeinsame Schlüssel',
    hint: 'Jeder dieser Schlüssel sperrt alle Zylinder dieser Bestellung.',
  },
  {
    id: 'optionen',
    short: 'Optionen',
    title: 'Schutz und Optionen',
    hint: 'Alles hier ist freiwillig. Sie können auch ohne Zusatzoption bestellen.',
  },
  {
    id: 'erweiterung',
    short: 'Erweiterung',
    title: 'Spätere Erweiterung',
    hint: 'Soll Ihre Schließung so hinterlegt werden, dass später weitere Zylinder dazu passen?',
  },
  {
    id: 'zusammenfassung',
    short: 'Zusammenfassung',
    title: 'Prüfen und in den Warenkorb legen',
    hint: 'Bitte prüfen Sie vor allem die Maße. Die Zylinder werden nach Ihren Angaben gefertigt.',
  },
];

/**
 * Zwischenstand im Browser. `expandable` bleibt offen, bis gewählt wurde. Die Option
 * „Erweiterbar reservieren“ steht nie in `extraIds`: Sie folgt allein `expandable`.
 * `manufacturerId` gilt für Hersteller des Katalogs, `herstellerAngabe` für Systeme der Stammliste.
 */
type ConfigState = Zusammenstellung;

const EXPANDABLE_HINTS: Record<'ja' | 'nein', InfoHint> = {
  ja: {
    title: 'Erweiterbar hinterlegen',
    body:
      'Wir vermerken Ihre Schließung, damit später weitere Zylinder mit derselben Schließung '
      + 'gefertigt werden können — etwa für eine zusätzliche Tür oder einen Anbau. Die '
      + 'Nachbestellung ist dann eine Ergänzung und kein neuer Satz.',
  },
  nein: {
    title: 'Ohne Hinterlegung bestellen',
    body:
      'Ihre Bestellung wird als abgeschlossener Satz gefertigt. Eine passgenaue Erweiterung ist '
      + 'später nicht in jedem Fall möglich. Wer dann eine weitere Tür einbinden möchte, braucht '
      + 'unter Umständen einen neuen Satz Zylinder mit neuen Schlüsseln.',
  },
};

const KEY_HINT: InfoHint = {
  title: 'Gemeinsame Schlüssel',
  body:
    'Gemeint ist die Gesamtzahl der Schlüssel, die Sie erhalten. Jeder davon sperrt alle Zylinder '
    + 'dieser Bestellung. Planen Sie einen Schlüssel je Person und zusätzlich einen Reserveschlüssel '
    + 'ein, den Sie getrennt aufbewahren.',
};

/* ---------- Hilfsfunktionen ---------------------------------------------- */

/** Zulässige Maße: Mindestmaß, danach die Schritte aus dem Katalog. */
function nearestOption(values: number[], target: number): number {
  return values.reduce(
    (best, value) => (Math.abs(value - target) < Math.abs(best - target) ? value : best),
    values[0] ?? target,
  );
}

/** Vorbelegung so nah wie möglich am Grundmaß der Bauform. */
function defaultMeasures(form: CylinderFormOption): Pick<CylinderLineItem, 'measureAMm' | 'measureBMm'> {
  const values = measureOptions(form);
  if (form.measures === 'beide') {
    const a = nearestOption(values, form.baseLengthMm / 2);
    return { measureAMm: a, measureBMm: nearestOption(values, form.baseLengthMm - a) };
  }
  return { measureAMm: nearestOption(values, form.baseLengthMm) };
}

function availableFunctions(catalog: CylinderCatalog, formId: CylinderFormOption['id']) {
  return catalog.functions.filter((fn) => fn.active && fn.forms.includes(formId));
}

/**
 * Wählbare Maße einer Position: mit Gefahrenfunktion (REQ-23) und bei ABUS (REQ-24) ohne das verkürzte Maß 27 mm, nach
 * derselben Regel wie in der Kasse. `marke` ist der Name des gewählten Herstellers.
 */
function masseDerPosition(catalog: CylinderCatalog, form: CylinderFormOption, functionId: string | undefined, marke?: string): number[] {
  return masseZurFunktion(form, catalog.functions.find((fn) => fn.id === functionId), marke);
}

/** Wählbare Bauformen: aktiv und — falls ein Hersteller gewählt ist — von ihm geführt. */
function availableForms(catalog: CylinderCatalog, hersteller?: CylinderManufacturer): CylinderFormOption[] {
  return catalog.forms.filter((form) => form.active && herstellerFuehrtBauform(hersteller, form.id));
}

function herstellerAusState(catalog: CylinderCatalog, manufacturerId: string): CylinderManufacturer | undefined {
  return manufacturerId ? aktiveHersteller(catalog).find((h) => h.id === manufacturerId) : undefined;
}

/* Adresse als äußerer Zustand (E5-OPUS-02): auf dem Server leer, im
   Browser die Suche; nach dem Bereinigen meldet ein eigenes Ereignis die neue Adresse. */
const ADRESSE_EREIGNIS = 'sm24-adresse';
function abonniereAdresse(melden: () => void) {
  window.addEventListener('popstate', melden);
  window.addEventListener(ADRESSE_EREIGNIS, melden);
  return () => {
    window.removeEventListener('popstate', melden);
    window.removeEventListener(ADRESSE_EREIGNIS, melden);
  };
}
function adresseBereinigen() {
  window.history.replaceState(null, '', window.location.pathname);
  window.dispatchEvent(new Event(ADRESSE_EREIGNIS));
}

/** Fortlaufende, vorhersagbare Kennung — gleich auf Server und im Browser. */
function nextUid(items: CylinderLineItem[]): string {
  let index = 1;
  while (items.some((item) => item.uid === `position-${index}`)) index += 1;
  return `position-${index}`;
}

function createItem(
  catalog: CylinderCatalog,
  items: CylinderLineItem[],
  hersteller?: CylinderManufacturer,
): CylinderLineItem | null {
  const form = availableForms(catalog, hersteller)[0];
  if (!form) return null;
  return {
    uid: nextUid(items),
    form: form.id,
    ...defaultMeasures(form),
    functionId: availableFunctions(catalog, form.id)[0]?.id,
    qty: 1,
  };
}

function isItemValid(catalog: CylinderCatalog, item: CylinderLineItem, hersteller?: CylinderManufacturer, marke?: string): boolean {
  const form = catalog.forms.find((f) => f.id === item.form && f.active);
  if (!form || !herstellerFuehrtBauform(hersteller, form.id)) return false;

  const values = masseDerPosition(catalog, form, item.functionId, marke);
  if (!values.includes(item.measureAMm)) return false;

  if (form.measures === 'beide') {
    if (item.measureBMm === undefined || !values.includes(item.measureBMm)) return false;
  } else if (item.measureBMm !== undefined) {
    return false;
  }

  const options = availableFunctions(catalog, form.id);
  if (options.length > 0 && !options.some((fn) => fn.id === item.functionId)) return false;

  return item.qty >= 1;
}

function cylinderCount(items: CylinderLineItem[]): number {
  return items.reduce((sum, item) => sum + item.qty, 0);
}

/** Preis einer einzelnen Position — dieselbe Rechnung wie für die Bestellung. */
function positionTotalCents(catalog: CylinderCatalog, item: CylinderLineItem, manufacturerId: string): number {
  return priceCylinderOrder(
    {
      items: [item],
      keyCount: catalog.includedKeys,
      extraIds: [],
      expandable: false,
      ...(manufacturerId ? { manufacturerId } : {}),
    },
    catalog,
  ).cylindersCents;
}

/* ---------- Konfigurator -------------------------------------------------- */

export function Konfigurator({
  catalog,
  formBilder,
  hilfe,
  sonderanfrage,
  systeme = KEINE_SYSTEME,
  bksAbCents,
  tutorialHinweise,
}: {
  catalog: CylinderCatalog;
  /** Formbild je Bauform (`forms[].id`), vom Server aus dem Register gelöst (`form-bilder.ts`, A-099). */
  formBilder?: Readonly<Partial<Record<string, MediaImage>>>;
  hilfe?: HilfeKontakt;
  /** E-Mail und WhatsApp für mehr als die Höchstzahl des Katalogs (REQ-30), aus den Einstellungen. */
  sonderanfrage?: Sonderanfrage;
  /** Systeme der Stammliste für gleichschließende Zylinder (FA-SHOP-04B); wählbar, solange der Katalog keine Hersteller anbietet. */
  systeme?: HerstellerSystem[];
  /** Ab-Preis von BKS PZ 88 aus der gepflegten Preisliste für den Verweis nach der Wahl von BKS (E-03). */
  bksAbCents?: number | null;
  /** Fertig gerenderte Tutorial-Hinweise der Seite beim Hilfeblock der Maße (FA-INHALT-01B, A-071). */
  tutorialHinweise?: { messen?: ReactNode; funktion?: ReactNode };
}) {
  const router = useRouter();
  const addCylinderOrder = useCartStore((state) => state.addCylinderOrder);
  const [submitting, setSubmitting] = useState(false);
  const [anlass, setAnlass] = useState<MengenAnlass | null>(null);

  const extras = useMemo(() => catalog.extras.filter((extra) => extra.active), [catalog]);
  const herstellerListe = useMemo(() => aktiveHersteller(catalog), [catalog]);
  const modus = herstellerModus(catalog, systeme);
  const erweiterbarOption = extras.find((extra) => extra.id === ERWEITERBAR_OPTION_ID);

  const initial = useMemo<ConfigState>(() => {
    const first = createItem(catalog, []);
    return {
      items: first ? [first] : [],
      keyCount: Math.max(1, catalog.includedKeys),
      extraIds: [],
      expandable: null,
      manufacturerId: '',
      components: [],
      herstellerAngabe: '',
    };
  }, [catalog]);

  /** Angaben der Schritte, ohne die Preisprüfung; gemeinsam für Schrittprüfung und Sperrhinweis. */
  function angabenPruefen(data: ConfigState) {
    const hersteller = herstellerAusState(catalog, data.manufacturerId);
    const marke = herstellerName(zuEntwurf(data, catalog, systeme), catalog);
    const count = cylinderCount(data.items);
    return {
      herstellerOk:
        modus === 'katalog'
          ? hersteller !== undefined
          : modus === 'angabe'
            ? data.herstellerAngabe === KEINE_HERSTELLER_VORGABE || gewaehltesSystem(data, systeme) !== undefined
            : true,
      cylindersOk:
        data.items.length > 0
        && count >= 1
        && count <= catalog.maxCylinders
        && data.items.every((item) => isItemValid(catalog, item, hersteller, marke)),
      keysOk: data.keyCount >= 1 && data.keyCount <= catalog.maxKeys,
      erweiterungOk: data.expandable !== null,
    };
  }

  const flow = useFlow<ConfigState>({
    id: FLOW_ID,
    steps: STEPS,
    initial,
    version: 1,
    // Den Herstellerschritt gibt es, wenn der Katalog Hersteller anbietet oder die Stammliste Systeme führt.
    isStepRelevant: (_data, stepId) => stepId !== 'hersteller' || modus !== 'keine',
    validate: (data, stepId) => {
      const { herstellerOk, cylindersOk, keysOk, erweiterungOk } = angabenPruefen(data);

      if (stepId === 'hersteller') return herstellerOk;
      if (stepId === 'zylinder') return cylindersOk;
      if (stepId === 'schluessel') return keysOk;
      if (stepId === 'erweiterung') return erweiterungOk;
      if (stepId === 'zusammenfassung') {
        // Unbestätigte Preise (FA-SHOP-04B): Der Knopf führt dann in die Anfrage statt in den Warenkorb.
        return zusammenfassungBereit({ herstellerOk, cylindersOk, keysOk, erweiterungOk });
      }
      return true;
    },
  });

  const { data } = flow;

  // Zusammenstellung als Link (KE5) in der Form des Konfigurator-Kerns (E5-OPUS-02): Ein
  // unveränderter Start wird sofort ersetzt, eine eigene Zusammenstellung erst nach Rückfrage.
  const adresse = useSyncExternalStore(abonniereAdresse, () => window.location.search, () => '');
  const linkRoh = useMemo(() => new URLSearchParams(adresse).get('plan'), [adresse]);
  const linkInhalt = useMemo(() => {
    const plan = linkRoh ? dekodiere(linkRoh) : null;
    return plan ? planZuPositionen(plan, catalog) : null;
  }, [linkRoh, catalog]);
  const linkFehler = Boolean(linkRoh) && !linkInhalt;
  useEffect(() => {
    if (linkInhalt && !linkInhalt.schutzTeilweise && istStartzustand(flow.data, initial)) {
      flow.update(ausLink(linkInhalt, initial));
      adresseBereinigen();
    }
  }, [linkInhalt, flow, initial]);
  const [linkStatus, setLinkStatus] = useState<{ url: string; kopiert: boolean } | { zuGross: true } | null>(null);
  const rueckfragen = useMemo(() => masseRueckfragen(data.items, catalog), [data.items, catalog]);

  async function linkKopieren() {
    const plan = positionenZuPlan(data.items, data.keyCount, { extraIds: data.extraIds, expandable: data.expandable });
    if (!passtInLink(plan)) {
      setLinkStatus({ zuGross: true });
      return;
    }
    const url = `${window.location.origin}${window.location.pathname}?plan=${kodiere(plan)}`;
    let kopiert = false;
    try {
      await navigator.clipboard.writeText(url);
      kopiert = true;
    } catch {
      kopiert = false;
    }
    setLinkStatus({ url, kopiert });
  }
  const hersteller = useMemo(() => herstellerAusState(catalog, data.manufacturerId), [catalog, data.manufacturerId]);
  const system = modus === 'angabe' ? gewaehltesSystem(data, systeme) : undefined;
  const draft = useMemo(() => zuEntwurf(data, catalog, systeme), [data, catalog, systeme]);
  const breakdown = useMemo(() => priceCylinderOrder(draft, catalog), [draft, catalog]);
  // Sperre für unbestätigte Preise (FA-SHOP-04): Solche Einträge zeigen keinen Betrag und gehen nicht in den Warenkorb.
  const unbestaetigt = useMemo(() => unbestaetigtePreise(draft, catalog), [draft, catalog]);
  const preisOffen = unbestaetigt.length > 0;
  const summeText = preisOffen ? 'auf Anfrage' : formatCents(breakdown.totalCents);
  const knopf = abschlussKnopf(preisOffen);
  const count = cylinderCount(data.items);
  // Über der Höchstzahl des Katalogs endet nichts still (REQ-30): Mengenfeld und „Weitere Tür hinzufügen“ öffnen den Dialog.
  const voll = count >= catalog.maxCylinders;
  const mengen = { name: 'mit gleicher Schließung', hoechstens: catalog.maxCylinders, kontakt: sonderanfrage, auswahl: auswahlZeilen(draft, catalog) };
  // Im Dialog zählt die gewünschte Zahl, nicht die, auf der das Feld jetzt steht.
  const gewuenscht = data.items.map((item) => (item.uid === anlass?.uid ? { ...item, qty: anlass.wunsch ?? item.qty } : item));
  const marke = herstellerName(draft, catalog);
  const extraKeys = Math.max(0, data.keyCount - catalog.includedKeys);

  const blockedHints: Record<string, string> = {
    hersteller: modus === 'angabe' ? 'Bitte wählen Sie einen Hersteller oder „Keine Vorgabe“.' : 'Bitte wählen Sie einen Hersteller.',
    zylinder:
      data.items.length === 0
        ? 'Bitte legen Sie mindestens eine Position an.'
        : count > catalog.maxCylinders
          ? `Über diesen Weg sind bis zu ${catalog.maxCylinders} Zylinder bestellbar. Bitte verringern Sie die Stückzahl.`
          : 'Bitte prüfen Sie bei jeder Position Bauform, Maße, Funktion und Stückzahl.',
    schluessel: `Bitte wählen Sie zwischen 1 und ${catalog.maxKeys} gemeinsamen Schlüsseln.`,
    erweiterung: 'Bitte wählen Sie aus, ob Ihre Schließung später erweiterbar sein soll.',
    zusammenfassung: 'Bitte vervollständigen Sie die vorherigen Schritte.',
  };

  function updateItem(uid: string, patch: Partial<CylinderLineItem>) {
    flow.set(
      'items',
      data.items.map((item) => (item.uid === uid ? { ...item, ...patch } : item)),
    );
  }

  /**
   * Neue Bauform: wählbare Maße und eine passende Funktion bleiben stehen (E5-PROBENUTZER-01), sonst Vorbelegung. 27 mm
   * bei ABUS bleibt ebenfalls stehen und wird an der Position gemeldet, statt still zu einem anderen Maß zu werden.
   */
  function mitBauform(item: CylinderLineItem, form: CylinderFormOption): CylinderLineItem {
    const measures = defaultMeasures(form);
    const funktionen = availableFunctions(catalog, form.id);
    const functionId = funktionen.some((fn) => fn.id === item.functionId) ? item.functionId : funktionen[0]?.id;
    const werte = masseDerPosition(catalog, form, functionId);
    const behalten = (wert: number | undefined, sonst: number | undefined) => (wert !== undefined && werte.includes(wert) ? wert : sonst);
    return {
      ...item,
      form: form.id,
      measureAMm: behalten(item.measureAMm, measures.measureAMm) ?? measures.measureAMm,
      measureBMm: form.measures === 'beide' ? behalten(item.measureBMm, measures.measureBMm) : undefined,
      functionId,
    };
  }

  /** Bauformwechsel: Maße und Funktion auf die neue Bauform anpassen. */
  function changeForm(uid: string, formId: string) {
    const form = availableForms(catalog, hersteller).find((f) => f.id === formId);
    if (!form) return;
    flow.set('items', data.items.map((item) => (item.uid === uid ? mitBauform(item, form) : item)));
  }

  /**
   * Herstellerwechsel: Komponenten gehören zum Hersteller und entfallen; Positionen mit einer
   * Bauform, die der neue Hersteller nicht führt, wechseln auf seine erste Bauform.
   */
  function changeManufacturer(id: string) {
    const neu = herstellerAusState(catalog, id);
    if (!neu || id === data.manufacturerId) return;
    const erste = availableForms(catalog, neu)[0];
    flow.update({
      manufacturerId: id,
      components: [],
      items: data.items.map((item) =>
        herstellerFuehrtBauform(neu, item.form) || !erste ? item : mitBauform(item, erste),
      ),
    });
  }

  function setComponentQty(name: string, qty: number) {
    const rest = data.components.filter((wahl) => wahl.name !== name);
    flow.set('components', qty >= 1 ? [...rest, { name, qty }] : rest);
  }

  function addPosition() {
    if (voll) {
      setAnlass({});
      return;
    }
    const item = createItem(catalog, data.items, hersteller);
    if (item) flow.set('items', [...data.items, item]);
  }

  function removePosition(uid: string) {
    flow.set('items', data.items.filter((item) => item.uid !== uid));
  }

  function toggleExtra(id: string) {
    // „Erweiterbar reservieren“ ist dieselbe Wahl wie „Erweiterbar: Ja“ im nächsten Schritt.
    if (id === ERWEITERBAR_OPTION_ID) {
      flow.set('expandable', data.expandable !== true);
      return;
    }
    flow.set(
      'extraIds',
      data.extraIds.includes(id)
        ? data.extraIds.filter((value) => value !== id)
        : [...data.extraIds, id],
    );
  }

  function handleSubmit() {
    if (!flow.canContinue || submitting) return;
    // Unbestätigter Preis: kein Warenkorb, sondern der Weg in die Anfrage.
    const aktion = abschlussAktion(preisOffen, ALLGEMEINE_ANFRAGE);
    if (aktion.art === 'anfrage') {
      router.push(aktion.href);
      return;
    }
    setSubmitting(true);
    addCylinderOrder(draft, breakdown.totalCents);
    clearFlow(FLOW_ID);
    router.push('/warenkorb');
  }

  const summary = useMemo<SummarySection[]>(() => {
    const selectedExtras = extras.filter((extra) => draft.extraIds.includes(extra.id));
    // Ist ein Preis nicht bestätigt, nennt die Zusammenfassung Mengen, aber keine Beträge (R9).
    const betrag = (text: string) => (preisOffen ? 'mit dem Angebot' : text);
    const herstellerAbschnitt: SummarySection[] = modus === 'angabe'
      ? [
          {
            title: 'Hersteller',
            rows: [
              { label: 'Hersteller', value: system?.name ?? 'keine Vorgabe' },
              { label: 'Hinweis', value: HERSTELLER_ANGABE_SATZ },
            ],
          },
        ]
      : hersteller
      ? [
          {
            title: 'Hersteller',
            rows: [
              { label: 'Hersteller', value: hersteller.name },
              {
                label: 'Aufpreis je Zylinder',
                value:
                  hersteller.surchargeCentsPerCylinder > 0
                    ? betrag(`${formatCents(hersteller.surchargeCentsPerCylinder)} (im Zylinderpreis enthalten)`)
                    : 'keiner',
              },
              ...breakdown.componentLines.map((line) => ({
                label: line.label,
                value: preisOffen ? `${line.qty} Stück` : `${line.qty} × ${formatCents(line.unitCents)} = ${formatCents(line.totalCents)}`,
              })),
            ],
          },
        ]
      : [];

    return [
      ...herstellerAbschnitt,
      {
        title: 'Zylinder',
        rows: breakdown.lines.map((line) => ({
          label: line.label,
          value: preisOffen ? `${line.qty} Stück` : `${line.qty} × ${formatCents(line.unitCents)} = ${formatCents(line.totalCents)}`,
        })),
      },
      {
        title: 'Gemeinsame Schlüssel',
        rows: [
          { label: 'Gesamtanzahl', value: `${data.keyCount} Stück` },
          { label: 'Im Grundpreis enthalten', value: `${catalog.includedKeys} Stück` },
          {
            label: 'Zusätzlich berechnet',
            value:
              extraKeys > 0
                ? (preisOffen ? `${extraKeys} Stück` : `${extraKeys} × ${formatCents(catalog.keyPriceCents)} = ${formatCents(breakdown.keysCents)}`)
                : 'keine',
          },
        ],
      },
      {
        title: 'Schutz und Optionen',
        rows:
          selectedExtras.length > 0
            ? selectedExtras.map((extra) => ({
                label: extra.label,
                value: betrag(`${formatCents(extra.priceCents)} ${
                  extra.unit === 'stueck' ? `je Zylinder · ${breakdown.cylinderCount} Zylinder` : 'einmalig'
                }`),
              }))
            : [{ label: 'Gewählte Optionen', value: 'keine' }],
      },
      {
        title: 'Spätere Erweiterung',
        rows: [
          {
            label: 'Schließung erweiterbar hinterlegen',
            value: data.expandable ? 'ja' : 'nein',
          },
        ],
      },
      {
        title: 'Preis',
        rows: preisOffen ? [{ label: 'Gesamt', value: 'auf Anfrage, Sie bekommen ein Angebot' }] : [
          { label: 'Zylinder', value: formatCents(breakdown.cylindersCents) },
          { label: 'Zusätzliche Schlüssel', value: formatCents(breakdown.keysCents) },
          { label: 'Optionen', value: formatCents(breakdown.extrasCents) },
          ...(breakdown.componentLines.length > 0
            ? [{ label: 'Zusatzkomponenten', value: formatCents(breakdown.componentsCents) }]
            : []),
          { label: 'Gesamt', value: formatCents(breakdown.totalCents) },
        ],
      },
    ];
  }, [breakdown, catalog, data.expandable, data.keyCount, draft.extraIds, extraKeys, extras, hersteller, modus, preisOffen, system]);

  // Ohne gepflegte Bauformen ist keine Zusammenstellung möglich.
  if (catalog.forms.filter((form) => form.active).length === 0) {
    return (
      <Alert tone="warning" title="Zusammenstellung derzeit nicht möglich">
        Im Katalog ist zurzeit keine Bauform freigeschaltet. Bitte nutzen Sie
        vorübergehend die allgemeine Anfrage, damit wir Ihre Zylinder von Hand erfassen können.
      </Alert>
    );
  }

  return (
    <FlowShell
      flow={flow}
      title="Gleichschließende Zylinder"
      submitLabel={knopf.label}
      onSubmit={handleSubmit}
      submitting={submitting}
      blockedHint={blockedHints[flow.step?.id ?? '']}
      summe={{ label: 'Summe', wert: summeText }}
      raster="seite"
      seite={
        <div className="space-y-4">
          {/* Laienerklärung mit Beispiel (G-09) und der Weg zur Schließanlage */}
          <div className="rounded-karte bg-surface-muted p-5 sm:p-6">
            <p className="text-small font-semibold text-foreground">Gleichschließung: ein Schlüssel für alle Türen</p>
            <p className="mt-1 text-small leading-relaxed text-foreground-muted">
              Bei einer Schließanlage ist das anders. Dort öffnet der Schlüssel des Kindes etwa nur sein Zimmer und
              die Haustür, der Schlüssel der Eltern alle Türen.
            </p>
            {/* Privat oder Unternehmen (G-30) */}
            <p className="mt-2 text-small leading-relaxed text-foreground-muted">
              Für ein Haus oder ein kleines Team genügt meist die Gleichschließung. Für Firmen mit mehreren Bereichen
              empfehlen wir eine Schließanlage.
            </p>
            <Link
              href="/service-und-termin/kontakt"
              className="mt-1 inline-flex min-h-touch items-center text-small font-semibold text-accent hover:underline"
            >
              Unsicher? Wir beraten Sie
            </Link>
            <Link
              href="/schliessanlagen/konfigurator"
              className="mt-2 inline-flex min-h-touch items-center text-small font-semibold text-accent hover:underline"
            >
              Schließanlage konfigurieren
            </Link>
          </div>
          <Button variant="outline" size="md" onClick={linkKopieren}>
            Zusammenstellung als Link speichern
          </Button>
          <div role="status" className="text-small text-foreground-muted">
            {linkStatus && 'zuGross' in linkStatus && (
              <p>Die Zusammenstellung ist zu groß für einen Link. Sie bleibt in diesem Browser gespeichert.</p>
            )}
            {linkStatus && 'url' in linkStatus && (
              <>
                <p>
                  {linkStatus.kopiert ? 'Link kopiert.' : 'Kopieren Sie diesen Link.'} Er enthält Bauformen, Maße und
                  die Schlüsselzahl, keine Kontaktdaten; Zusatzoptionen wählen Sie danach neu.
                </p>
                {!linkStatus.kopiert && (
                  <input
                    readOnly
                    value={linkStatus.url}
                    aria-label="Link zur Zusammenstellung"
                    onFocus={(e) => e.currentTarget.select()}
                    className="mt-2 w-full rounded-feld border border-input bg-surface px-3 py-2 font-mono text-caption text-foreground"
                  />
                )}
              </>
            )}
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        {linkFehler && (
          <Alert tone="warning" title="Der Link ließ sich nicht öffnen">
            Er enthält keine Gleichschließung, die sich hier bestellen lässt, oder ist unvollständig. Eine Anlage
            mit unterschiedlichen Schlüsseln planen Sie im{' '}
            <Link href="/schliessanlagen/konfigurator" className="font-semibold text-accent hover:underline">
              Konfigurator für Schließanlagen
            </Link>
            .
          </Alert>
        )}
        {linkInhalt && (linkInhalt.schutzTeilweise || !istStartzustand(data, initial)) && (
          <Alert tone="info" title="Zusammenstellung aus dem Link übernehmen?">
            <p>
              Der Link enthält {linkInhalt.items.reduce((n, item) => n + item.qty, 0)} Zylinder und {linkInhalt.keyCount}{' '}
              Schlüssel{linkInhalt.extraIds.length ? ', mit Ziehschutz' : ''}
              {linkInhalt.expandable ? ', später erweiterbar' : ''}. Ihre bisherige Zusammenstellung würde ersetzt, auch
              Optionen und Hersteller.
            </p>
            {linkInhalt.schutzTeilweise && (
              <p className="mt-2">
                Ziehschutz nur an einigen Türen lässt sich hier nicht bestellen; dafür fragen Sie bitte ein Angebot
                an. Übernommen werden die Zylinder ohne Ziehschutz.
              </p>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                size="md"
                onClick={() => {
                  flow.update(ausLink(linkInhalt, initial));
                  adresseBereinigen();
                }}
              >
                Übernehmen
              </Button>
              <Button size="md" variant="outline" onClick={adresseBereinigen}>
                Meine behalten
              </Button>
            </div>
          </Alert>
        )}

        {/* Aufmaß vor Ort (REQ-54): am Anfang, bei den Maßen und vor dem letzten Knopf. */}
        {flow.isFirst && <AufmassHinweis position="anfang" />}

        {/* Laufende Summe — in jedem Schritt sichtbar */}
        <div aria-live="polite">
          <dl className="grid grid-cols-2 border-y border-border sm:grid-cols-4">
            <div className="py-4 pr-3 sm:pr-4">
              <dt className="text-caption font-semibold text-foreground-muted">
                Zylinder
              </dt>
              <dd className="mt-1 text-title-sm font-semibold tabular-nums text-foreground">
                {breakdown.cylinderCount}
              </dd>
            </div>
            <div className="border-l border-border py-4 pl-3 pr-3 sm:pl-4 sm:pr-4">
              <dt className="text-caption font-semibold text-foreground-muted">
                Schlüssel
              </dt>
              <dd className="mt-1 text-title-sm font-semibold tabular-nums text-foreground">
                {data.keyCount}
              </dd>
            </div>
            <div className="py-4 pr-3 sm:border-l sm:border-border sm:pl-4 sm:pr-4">
              <dt className="text-caption font-semibold text-foreground-muted">
                Optionen
              </dt>
              <dd className="mt-1 text-title-sm font-semibold tabular-nums text-foreground">
                {draft.extraIds.length}
              </dd>
            </div>
            <div className="border-l border-border py-4 pl-3 pr-3 sm:pl-4 sm:pr-4">
              <dt className="text-caption font-semibold text-foreground-muted">
                Laufende Summe
              </dt>
              <dd
                key={summeText}
                className="mt-1 text-title font-bold tabular-nums text-foreground animate-schleier-ein"
              >
                {summeText}
              </dd>
            </div>
          </dl>
          <PreisHinweis className="mt-2" />
          {preisOffen ? (
            <p className="mt-1 text-small leading-snug text-foreground-muted">
              {preisSperreText(unbestaetigt)} Diese Zusammenstellung schicken Sie uns am Ende als Anfrage und
              bekommen ein Angebot.
            </p>
          ) : (
            <p className="mt-1 text-small leading-snug text-foreground-muted">
              {VERSANDPARTNER_SATZ} Die Versandart wählen Sie im Warenkorb. Bis dahin ändert sich die Summe mit jeder
              Anpassung.
            </p>
          )}
        </div>

        {/* Hersteller ohne Herstellerpreise: Systeme der Stammliste als Angabe (FA-SHOP-04B) */}
        {flow.step?.id === 'hersteller' && modus === 'angabe' && (
          <HerstellerAngabeWahl systeme={systeme} wert={data.herstellerAngabe} onWahl={(wert) => flow.set('herstellerAngabe', wert)} />
        )}

        {/* Hersteller des Katalogs mit seiner Preisregel (Bestand) */}
        {flow.step?.id === 'hersteller' && modus === 'katalog' && (
          <div className="space-y-4">
            <fieldset>
              <legend className="mb-3 text-body font-semibold text-foreground">
                Von welchem Hersteller sollen Ihre Zylinder sein?
              </legend>
              <div className="space-y-3">
                {herstellerListe.map((eintrag) => (
                  <OptionCard
                    key={eintrag.id}
                    name="hersteller"
                    value={eintrag.id}
                    checked={data.manufacturerId === eintrag.id}
                    onSelect={changeManufacturer}
                    title={eintrag.name}
                    description={eintrag.description || undefined}
                    meta={
                      eintrag.priceUnconfirmed
                        ? PREIS_AUF_ANFRAGE
                        : eintrag.surchargeCentsPerCylinder > 0
                          ? `+ ${formatCents(eintrag.surchargeCentsPerCylinder)} je Zylinder`
                          : 'ohne Aufpreis'
                    }
                  />
                ))}
              </div>
            </fieldset>
            <p className="text-small leading-relaxed text-foreground-muted">
              Weitere Hersteller oder Sonderlösungen auf Anfrage. Schreiben Sie uns über die{' '}
              <Link href="/service-und-termin/anfrage" className="font-semibold text-accent hover:underline">
                allgemeine Anfrage
              </Link>
              .
            </p>
          </div>
        )}

        {/* BKS gewählt: Verweis auf den eigenen Konfigurator (E-03). Wechsel zu ABUS mit schon gewählten 27 mm
            (REQ-24): sagen, nicht still ändern */}
        {flow.step?.id === 'hersteller' && (
          <div aria-live="polite" className="empty:hidden">
            <BksPz88Verweis marke={marke} abCents={bksAbCents} />
            <AbusKurzmassHinweis positionen={data.items.flatMap((item, index) => (abusMitKurzmass(item, marke) ? [index + 1] : []))} />
          </div>
        )}

        {/* Schritt 1 — Zylinder */}
        {flow.step?.id === 'zylinder' && (
          <div className="space-y-4">
            {/* Direkt zur Messanleitung; der Zwischenstand bleibt gespeichert (A-164, Kaufweg AK-01). */}
            <Link
              href="/gleichschliessende-zylinder#messen"
              className="inline-flex min-h-touch items-center gap-2 text-small font-semibold text-accent hover:underline"
            >
              <GlyphLineal size={16} className="shrink-0" />
              Zylinder richtig ausmessen
            </Link>

            {data.items.length === 0 && (
              <Alert tone="info" title="Noch keine Position angelegt">
                Legen Sie für jede Tür eine eigene Position an. Bauform und Maße können sich von
                Tür zu Tür unterscheiden.
              </Alert>
            )}

            {data.items.map((item, index) => (
              <PositionCard
                key={item.uid}
                catalog={catalog}
                formBilder={formBilder}
                hersteller={hersteller}
                marke={marke}
                item={item}
                index={index}
                maxQty={Math.max(1, catalog.maxCylinders - (count - item.qty))}
                canRemove={data.items.length > 1}
                onChangeForm={(formId) => changeForm(item.uid, formId)}
                onUpdate={(patch) => updateItem(item.uid, patch)}
                onRemove={() => removePosition(item.uid)}
                onUeberMax={(wunsch, gesetzt) => setAnlass({ uid: item.uid, wunsch, gesetzt })}
              />
            ))}

            <Button variant="outline" size="lg" fullWidth onClick={addPosition}>
              <GlyphPlus size={18} />
              Weitere Tür hinzufügen
            </Button>

            {/* Weitere Bauformen nur aus dem Katalog; sonst der Weg in die Anfrage (FA-15-03). */}
            <p className="text-small leading-relaxed text-foreground-muted">
              Ihre Bauform ist nicht dabei?{' '}
              <Link href={ANDERE_BAUFORM_ANFRAGE} className="font-semibold text-accent hover:underline">
                Andere Bauform anfragen
              </Link>
            </p>

            <p className="text-small leading-relaxed text-foreground-muted">
              Bisher {count} von {catalog.maxCylinders} möglichen Zylindern.
            </p>
            {voll && <MengenHinweis {...mengen} />}

            {/* Übliche Sets zwei bis zehn Zylinder (G-28); bestellbar bleibt alles bis zur Höchstzahl (G9) */}
            {count > SET_UEBLICH.bis && !voll && (
              <Alert tone="info" title={`Mehr als ${SET_UEBLICH.bis} Zylinder`}>
                Bis {catalog.maxCylinders} Zylinder bestellen Sie hier direkt. Eine größere Schließung prüfen wir gern
                vorab mit Ihnen:{' '}
                <Link href="/service-und-termin/kontakt" className="font-semibold text-accent hover:underline">
                  Frage zur Zusammenstellung stellen
                </Link>
                .
              </Alert>
            )}

            {/* Maß unbekannt: kein Ende des Wegs (FA-QA-02), sondern Aufmaß vor Ort oder Anfrage mit Foto; die
                Anleitung zum Messen steht oben im Schritt. */}
            <AufmassHinweis position="mitte" />
            <TelefonZumMass hilfe={hilfe} />
            <p className="text-small leading-relaxed text-foreground-muted">
              Sie können uns auch eine{' '}
              <Link href="/service-und-termin/anfrage" className="font-semibold text-accent underline">
                Anfrage mit Foto Ihres Zylinders
              </Link>{' '}
              schicken.
            </p>
            {tutorialHinweise?.messen}
            {tutorialHinweise?.funktion}

            {/* Rückfragen der Maßprüfung des Kerns (E5-OPUS-02): halten nichts auf */}
            {rueckfragen.length > 0 && (
              <Alert tone="info" title="Bitte prüfen Sie die Maße">
                <ul className="space-y-1">
                  {rueckfragen.map((text) => (
                    <li key={text}>{text}</li>
                  ))}
                </ul>
              </Alert>
            )}
          </div>
        )}

        {/* Schritt 2 — Schlüssel */}
        {flow.step?.id === 'schluessel' && (
          <div className="space-y-4">
            <Card>
              <CardBody className="space-y-5">
                <Field
                  label="Anzahl gemeinsamer Schlüssel"
                  info={KEY_HINT}
                  hint={`Möglich sind 1 bis ${catalog.maxKeys} Schlüssel.`}
                  required
                >
                  {({ id, describedBy }) => (
                    <div aria-describedby={describedBy}>
                      <QuantityInput
                        id={id}
                        label="Anzahl gemeinsamer Schlüssel"
                        value={data.keyCount}
                        min={1}
                        max={catalog.maxKeys}
                        onChange={(value) => flow.set('keyCount', value)}
                      />
                    </div>
                  )}
                </Field>

                <dl className="divide-y divide-border rounded-karte border border-border bg-surface">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3">
                    <dt className="text-small text-foreground-muted">Im Grundpreis enthalten</dt>
                    <dd className="text-body font-semibold tabular-nums text-foreground">
                      {catalog.includedKeys} Stück
                    </dd>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3">
                    <dt className="text-small text-foreground-muted">
                      {catalog.keyPriceUnconfirmed
                        ? `Zusätzliche Schlüssel, ${PREIS_AUF_ANFRAGE}`
                        : `Zusätzliche Schlüssel je ${formatCents(catalog.keyPriceCents)}`}
                    </dt>
                    <dd className="text-body font-semibold tabular-nums text-foreground">
                      {extraKeys} Stück
                    </dd>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 bg-surface-muted px-4 py-3">
                    <dt className="text-small font-semibold text-foreground">Summe Schlüssel</dt>
                    <dd className="text-body font-bold tabular-nums text-foreground">
                      {preisOffen ? 'auf Anfrage' : formatCents(breakdown.keysCents)}
                    </dd>
                  </div>
                </dl>
              </CardBody>
            </Card>

            <Alert tone="info" title="Alle Schlüssel sind gleichwertig">
              Jeder dieser Schlüssel sperrt jeden Zylinder dieser Bestellung. Eine Unterscheidung
              nach Personen oder Türen ist damit nicht möglich. Dafür planen wir eine Schließanlage.
            </Alert>
          </div>
        )}

        {/* Schritt 3 — Schutz und Optionen */}
        {flow.step?.id === 'optionen' && (
          <div className="space-y-4">
            <fieldset>
              <legend className="sr-only">Schutz und Optionen auswählen</legend>
              <div className="space-y-3">
                {extras.map((extra) => (
                  <OptionCard
                    key={extra.id}
                    multiple
                    name="zylinder-optionen"
                    value={extra.id}
                    checked={draft.extraIds.includes(extra.id)}
                    onSelect={toggleExtra}
                    title={extra.label}
                    description={extra.description}
                    info={extra.info}
                    meta={
                      extra.priceUnconfirmed
                        ? PREIS_AUF_ANFRAGE
                        : `${formatCents(extra.priceCents)} ${extra.unit === 'stueck' ? 'je Zylinder' : 'einmalig'}`
                    }
                  />
                ))}
              </div>
            </fieldset>

            <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-karte bg-surface-muted p-5 sm:p-6">
              <p className="text-small font-semibold text-foreground">Summe Optionen</p>
              <p className="text-body font-bold tabular-nums text-foreground">
                {preisOffen ? 'auf Anfrage' : formatCents(breakdown.extrasCents)}
              </p>
            </div>

            {/* Zusatzkomponenten des gewählten Herstellers mit Stückzahl */}
            {hersteller && hersteller.components.length > 0 && (
              <fieldset className="border-t border-border pt-5">
                <legend className="mb-1 text-body font-semibold text-foreground">
                  Zusatzkomponenten von {hersteller.name}
                </legend>
                <p className="mb-3 text-small leading-relaxed text-foreground-muted">
                  Weitere Teile mit derselben Schließung. Freiwillig — Stückzahl 0 heißt: nicht gewählt.
                </p>
                <ul className="divide-y divide-border rounded-karte bg-surface-muted">
                  {hersteller.components.map((komponente, index) => {
                    const qty = data.components.find((wahl) => wahl.name === komponente.name)?.qty ?? 0;
                    return (
                      <li key={komponente.name} className="flex flex-wrap items-center justify-between gap-4 px-4 py-3">
                        <div className="min-w-0">
                          <p className="text-small font-semibold text-foreground">{komponente.name}</p>
                          {komponente.description && (
                            <p className="mt-0.5 text-small text-foreground-muted">{komponente.description}</p>
                          )}
                          <p className="mt-1 text-small tabular-nums text-foreground-muted">
                            {hersteller.priceUnconfirmed ? PREIS_AUF_ANFRAGE : `${formatCents(komponente.priceCents)} je Stück`}
                          </p>
                        </div>
                        <QuantityInput
                          id={`komponente-${index}`}
                          label={`Stückzahl ${komponente.name}`}
                          value={qty}
                          min={0}
                          max={catalog.maxCylinders}
                          onChange={(value) => setComponentQty(komponente.name, value)}
                        />
                      </li>
                    );
                  })}
                </ul>
                <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2 rounded-karte bg-surface-muted p-5 sm:p-6">
                  <p className="text-small font-semibold text-foreground">Summe Zusatzkomponenten</p>
                  <p className="text-body font-bold tabular-nums text-foreground">
                    {preisOffen ? 'auf Anfrage' : formatCents(breakdown.componentsCents)}
                  </p>
                </div>
              </fieldset>
            )}

            <p className="text-small leading-relaxed text-foreground-muted">
              Optionen mit Preis je Zylinder werden für jeden Zylinder dieser Bestellung gerechnet, zurzeit <span className="whitespace-nowrap tabular-nums text-foreground">{breakdown.cylinderCount} Stück</span>.
              Sie können jede Option wieder abwählen.
            </p>
          </div>
        )}

        {/* Schritt 4 — Erweiterung */}
        {flow.step?.id === 'erweiterung' && (
          <div className="space-y-4">
            <fieldset>
              <legend className="mb-3 text-body font-semibold text-foreground">
                Soll Ihre Schließung später erweiterbar sein?
              </legend>
              <div className="space-y-3">
                <OptionCard
                  name="erweiterbar"
                  value="ja"
                  checked={data.expandable === true}
                  onSelect={() => flow.set('expandable', true)}
                  title="Ja, Schließung hinterlegen"
                  description="Später lassen sich weitere Zylinder mit derselben Schließung ergänzen."
                  info={EXPANDABLE_HINTS.ja}
                  meta={
                    erweiterbarOption
                      ? erweiterbarOption.priceUnconfirmed
                        ? PREIS_AUF_ANFRAGE
                        : `+ ${formatCents(erweiterbarOption.priceCents)} ${
                            erweiterbarOption.unit === 'stueck' ? 'je Zylinder' : 'einmalig'
                          }`
                      : undefined
                  }
                />
                <OptionCard
                  name="erweiterbar"
                  value="nein"
                  checked={data.expandable === false}
                  onSelect={() => flow.set('expandable', false)}
                  title="Nein, abgeschlossener Satz"
                  description="Die Bestellung bleibt so, wie sie ist. Eine spätere Ergänzung ist nicht zugesagt."
                  info={EXPANDABLE_HINTS.nein}
                />
              </div>
            </fieldset>

            {erweiterbarOption && (
              <Alert tone="info" title="Hinterlegung als Option">
                {erweiterbarOption.priceUnconfirmed || preisOffen ? (
                  <>
                    Mit „Ja“ ist die Option „{erweiterbarOption.label}“ gewählt. Ihren Preis nennen wir Ihnen im
                    Angebot. Sie steht auch im Schritt „Schutz und Optionen“.
                  </>
                ) : (
                  <>
                    Mit „Ja“ ist die Option „{erweiterbarOption.label}“ für{' '}
                    <span className="whitespace-nowrap font-semibold tabular-nums">
                      {formatCents(erweiterbarOption.priceCents)}
                    </span>{' '}
                    {erweiterbarOption.unit === 'stueck' ? 'je Zylinder' : 'einmalig'} gewählt und in der
                    Summe enthalten. Sie steht auch im Schritt „Schutz und Optionen“.
                  </>
                )}
                <span className="mt-3 block">
                  <Button variant="outline" size="md" onClick={() => flow.goTo('optionen')}>
                    Optionen noch einmal ansehen
                  </Button>
                </span>
              </Alert>
            )}
          </div>
        )}

        {/* Schritt 5 — Zusammenfassung */}
        {flow.step?.id === 'zusammenfassung' && (
          <div className="space-y-6">
            {preisOffen && (
              <AnfrageWeg
                sperrText={preisSperreText(unbestaetigt)}
                href={ALLGEMEINE_ANFRAGE}
                hersteller={hersteller?.name ?? system?.name}
                komponenten={(draft.components?.length ?? 0) > 0}
              />
            )}
            {/* Je Position die Maßzeichnung, damit die Maße vor dem Bestellen sichtbar geprüft werden;
                die Zahlen stehen vollständig im Schriftfeld darunter. Die Spalten sind schmal, deshalb
                steht hier immer die schmale Fassung, und drei Spalten gibt es erst ab xl: So bleibt die
                Schrift in der Zeichnung bei jeder Fensterbreite über 14 px (FA-26-01; im Browser
                gemessen: 1024 px zwei Spalten, 1280 px drei Spalten mit etwa 237 px je Zeichnung). */}
            <div>
              <p className="text-caption font-semibold text-foreground-muted">Ihre Zylinder</p>
              <ul className="mt-2 grid gap-x-gutter border-t border-border sm:grid-cols-2 xl:grid-cols-3">
                {data.items.map((item, index) => (
                  <li key={item.uid} className="border-b border-border py-4">
                    <p className="text-caption font-semibold text-foreground-muted">
                      Position {index + 1}
                    </p>
                    <ZylinderMassLive
                      form={item.form}
                      aussen={item.measureAMm}
                      innen={item.measureBMm}
                      name={catalog.forms.find((f) => f.id === item.form)?.label ?? ''}
                      schmal
                      className="mt-2"
                    />
                  </li>
                ))}
              </ul>
            </div>

            {/* Der Maßhinweis steht vor der Summe, damit er vor dem Preis gelesen wird (A-164, Kaufweg AK-06). */}
            <p className="flex items-start gap-3 text-small leading-relaxed text-foreground-muted">
              <GlyphWarnung size={18} className="mt-0.5 shrink-0 text-warning" />
              <span>
                <span className="font-semibold text-foreground">Anfertigung nach Ihren Maßen.</span>{' '}
                Die Zylinder werden nach den hier angegebenen Maßen gefertigt. Bitte prüfen Sie Maß A
                und Maß B jeder Position, bevor Sie fortfahren. Änderungen sind über die
                Schrittleiste jederzeit möglich.
              </span>
            </p>

            <SummaryList sections={summary} variante="schriftfeld" hervorheben="Gesamt" />

            <AufmassHinweis position="ende" />

            <div className="flex flex-wrap gap-3">
              <Button variant="outline" size="md" onClick={() => flow.goTo('zylinder')}>
                Maße noch einmal prüfen
              </Button>
              <Button variant="ghost" size="md" onClick={flow.reset}>
                Zusammenstellung verwerfen
              </Button>
            </div>

            <HilfeBlock hilfe={hilfe} stelle="preis" titel="Fragen zu Preis oder Bestellung?" satz="Wir prüfen Ihre Zusammenstellung gern mit Ihnen, bevor Sie bestellen." />
          </div>
        )}
      </div>
      {/* Außerhalb des Zeilenabstands, der den mittig stehenden Dialog sonst verschöbe. */}
      <MengenDialog anlass={anlass} beiSchliessen={() => setAnlass(null)} {...mengen} auswahl={auswahlZeilen({ ...draft, items: gewuenscht }, catalog)} />
    </FlowShell>
  );
}

/* ---------- Eine Position ------------------------------------------------- */

interface PositionCardProps {
  catalog: CylinderCatalog;
  formBilder?: Readonly<Partial<Record<string, MediaImage>>>;
  /** Gewählter Hersteller: begrenzt die Bauformen und trägt seinen Aufpreis bei. */
  hersteller?: CylinderManufacturer;
  /** Name des gewählten Herstellers, auch bei einer Angabe ohne Preiswirkung: ABUS führt 27 mm nicht. */
  marke?: string;
  item: CylinderLineItem;
  index: number;
  maxQty: number;
  canRemove: boolean;
  onChangeForm: (formId: string) => void;
  onUpdate: (patch: Partial<CylinderLineItem>) => void;
  onRemove: () => void;
  /** Wunsch über der Höchstzahl und die Zahl, auf der das Feld jetzt steht. */
  onUeberMax: (wunsch: number, gesetzt: number) => void;
}

function PositionCard({
  catalog,
  formBilder,
  hersteller,
  marke,
  item,
  index,
  maxQty,
  canRemove,
  onChangeForm,
  onUpdate,
  onRemove,
  onUeberMax,
}: PositionCardProps) {
  // Maß, das mit der Wahl der Gefahrenfunktion von 27 mm weggerückt ist: gesagt, nicht still geändert.
  const [gerueckt, setGerueckt] = useState<number | null>(null);
  const form = catalog.forms.find((f) => f.id === item.form && f.active);
  const forms = availableForms(catalog, hersteller);
  const functions = catalog.functions.filter((fn) => fn.active);

  if (!form) return null;

  const values = masseDerPosition(catalog, form, item.functionId, marke);
  const ohneKurzmass = values.length < measureOptions(form).length;
  const beiAbus = masseZurFunktion(form, undefined, marke).length < measureOptions(form).length;
  const bereich = `${formatMillimeter(values[0] ?? form.minMm)} bis ${formatMillimeter(form.maxMm)}`;

  /** Funktion wählen; ein Maß, das es mit ihr nicht gibt, rückt auf das nächste wählbare. */
  const waehleFunktion = (functionId: string) => {
    const werte = masseDerPosition(catalog, form, functionId, marke);
    const passend = (mm: number) => (werte.includes(mm) ? mm : nearestOption(werte, mm));
    const measureAMm = passend(item.measureAMm);
    const measureBMm = item.measureBMm === undefined ? undefined : passend(item.measureBMm);
    setGerueckt(measureAMm !== item.measureAMm ? measureAMm : measureBMm !== item.measureBMm ? (measureBMm ?? null) : null);
    onUpdate({ functionId, measureAMm, ...(measureBMm === undefined ? {} : { measureBMm }) });
  };
  const measureFigure = catalog.measuringInfo.figure ?? catalog.measuringFigure;
  const positionTotal = positionTotalCents(catalog, item, hersteller?.id ?? '');
  const positionPreisOffen = Boolean(hersteller?.priceUnconfirmed) || unbestaetigteInPosition(item, catalog).length > 0;
  // Nach einem Bauformwechsel oder aus einem alten Zwischenstand kann ein Maß
  // außerhalb des erlaubten Bereichs liegen — dann bleibt die Auswahl leer.
  const hasA = values.includes(item.measureAMm);
  const hasB = item.measureBMm !== undefined && values.includes(item.measureBMm);

  return (
    <Card>
      <CardHeader className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-body font-semibold text-foreground">Position {index + 1}</h3>
          <Badge tone="accent">{form.label}</Badge>
        </div>
        {canRemove && <EntfernenKnopf kompakt gegenstand={`Position ${index + 1}`} onClick={onRemove} />}
      </CardHeader>

      <CardBody className="space-y-6">
        {/* Bauform */}
        <fieldset>
          <legend className="mb-3 flex items-center gap-2 text-small font-semibold text-foreground">
            Bauform
            <InfoTip
              hint={{
                title: 'Bauform wählen',
                body:
                  'Die Bauform bestimmt, wie der Zylinder bedient wird: beidseitig mit Schlüssel, '
                  + 'innen mit Knauf oder nur von einer Seite. Sie können in einer Bestellung '
                  + 'verschiedene Bauformen mischen — die Schließung bleibt dieselbe.',
              }}
            />
          </legend>
          <div className="grid gap-3 md:grid-cols-3">
            {forms.map((option) => (
              <OptionCard
                key={option.id}
                name={`bauform-${item.uid}`}
                value={option.id}
                checked={option.id === item.form}
                onSelect={onChangeForm}
                title={option.label}
                description={option.description}
                info={option.info}
                bild={formBilder?.[option.id] ? <FormSymbolbild bild={formBilder[option.id]!} /> : undefined}
                bildLage="oben"
                meta={
                  option.priceUnconfirmed || hersteller?.priceUnconfirmed
                    ? PREIS_AUF_ANFRAGE
                    : `ab ${formatCents(option.basePriceCents + (hersteller?.surchargeCentsPerCylinder ?? 0))}`
                }
              />
            ))}
          </div>
        </fieldset>

        {/* Maße */}
        <div className="border-t border-border pt-5">
          <div className="flex items-center gap-2">
            <h4 className="text-small font-semibold text-foreground">Maße dieser Tür</h4>
            <InfoTip hint={catalog.measuringInfo} />
          </div>

          <div className="mt-3 grid gap-4 lg:grid-cols-12">
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
              <Field
                label={form.measureLabels.a}
                hint={bereich}
                required
              >
                {({ id, describedBy }) => (
                  <Select
                    id={id}
                    aria-describedby={describedBy}
                    invalid={!hasA}
                    className="font-mono font-semibold tabular-nums text-foreground"
                    value={hasA ? item.measureAMm : ''}
                    onChange={(event) => {
                      setGerueckt(null);
                      onUpdate({ measureAMm: Number(event.target.value) });
                    }}
                  >
                    {!hasA && <option value="">Bitte wählen</option>}
                    {values.map((mm) => (
                      <option key={mm} value={mm}>
                        {formatMillimeter(mm)}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>

              {form.measures === 'beide' && (
                <Field
                  label={form.measureLabels.b ?? 'Maß B (innen)'}
                  hint={bereich}
                  required
                >
                  {({ id, describedBy }) => (
                    <Select
                      id={id}
                      aria-describedby={describedBy}
                      invalid={!hasB}
                      className="font-mono font-semibold tabular-nums text-foreground"
                      value={hasB ? item.measureBMm : ''}
                      onChange={(event) => {
                        setGerueckt(null);
                        onUpdate({ measureBMm: Number(event.target.value) });
                      }}
                    >
                      {!hasB && <option value="">Bitte wählen</option>}
                      {values.map((mm) => (
                        <option key={mm} value={mm}>
                          {formatMillimeter(mm)}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
              )}
              <div role="status" className="text-small leading-relaxed text-foreground-muted empty:hidden sm:col-span-2 lg:col-span-1">
                {beiAbus ? <AbusKurzmass /> : ohneKurzmass && KURZMASS_OHNE_GEFAHRENFUNKTION}
                {abusMitKurzmass(item, marke) && (
                  <span className="block font-semibold text-foreground">Gewählt waren {formatMillimeter(KURZMASS_MM)}. Bitte wählen Sie das Maß neu.</span>
                )}
                {ohneKurzmass && gerueckt !== null && (
                  <span className="block font-semibold text-foreground">Wir haben das Maß auf {formatMillimeter(gerueckt)} geändert.</span>
                )}
              </div>
            </div>

            {/* Foto vor Zeichnung (K-008): ohne Messfoto folgt die Maßzeichnung live den Maßen (B-17).
                Neben den Feldern erst ab lg; darunter in voller Breite, sonst wird die Schrift zu klein. */}
            <div className="lg:col-span-7 lg:row-span-2">
              {measureFigure.bild ? (
                <KompaktBild slot={measureFigure} />
              ) : (
                <ZylinderMassLive
                  form={item.form}
                  aussen={item.measureAMm}
                  innen={item.measureBMm}
                  name={form.label}
                />
              )}
            </div>

            <p className="text-small leading-relaxed text-foreground-muted lg:col-span-5">
            Gemessen wird ab der Mitte der Stulpschraube, der langen Schraube in der Türkante. Maß A messen Sie
            nach außen{form.measures === 'beide' ? ', Maß B nach innen' : ''}. Gesamtlänge dieser Position:{' '}
            <span className="whitespace-nowrap tabular-nums text-foreground">{formatMillimeter(item.measureAMm + (item.measureBMm ?? 0))}</span>.{' '}
            {form.priceUnconfirmed ? (
              <>Den Preis dieser Bauform nennen wir Ihnen im Angebot.</>
            ) : (
              <>
                Bis{' '}
                <span className="whitespace-nowrap tabular-nums text-foreground">{formatMillimeter(form.baseLengthMm)}</span> gilt der Grundpreis, darüber kommen{' '}
                <span className="whitespace-nowrap tabular-nums text-foreground">{formatCents(form.lengthSurchargeCents)}</span> je angefangene <span className="whitespace-nowrap tabular-nums text-foreground">5 mm</span> hinzu.
              </>
            )}
            </p>
          </div>
        </div>

        {/* Funktion */}
        {functions.length > 0 && (
          <fieldset>
            <legend className="mb-3 text-small font-semibold text-foreground">Funktion</legend>
            <div className="space-y-3">
              {functions.map((fn) => {
                const allowed = fn.forms.includes(form.id);
                return (
                  <OptionCard
                    key={fn.id}
                    name={`funktion-${item.uid}`}
                    value={fn.id}
                    checked={fn.id === item.functionId}
                    disabled={!allowed}
                    onSelect={(value) => {
                      if (allowed) waehleFunktion(value);
                    }}
                    title={fn.label}
                    description={fn.description}
                    info={fn.info}
                    meta={
                      allowed
                        ? fn.priceUnconfirmed
                          ? PREIS_AUF_ANFRAGE
                          : fn.surchargeCents > 0
                            ? `+ ${formatCents(fn.surchargeCents)} je Zylinder`
                            : 'ohne Aufpreis'
                        : `nicht für ${form.label}`
                    }
                  />
                );
              })}
            </div>
          </fieldset>
        )}

        {/* Stückzahl und Zwischensumme */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-t border-border pt-5">
          <Field
            label="Stückzahl dieser Position"
            hint={`Höchstens ${maxQty} Stück möglich.`}
            className="min-w-0"
          >
            {({ id, describedBy }) => (
              <div aria-describedby={describedBy}>
                <QuantityInput
                  id={id}
                  label={`Stückzahl Position ${index + 1}`}
                  value={item.qty}
                  min={1}
                  max={maxQty}
                  onChange={(value) => onUpdate({ qty: value })}
                  onUeberMax={(wunsch) => onUeberMax(wunsch, maxQty)}
                />
              </div>
            )}
          </Field>

          <p className="ml-auto text-right">
            <span className="block text-caption font-semibold text-foreground-muted">
              Zwischensumme
            </span>
            <span className="mt-1 block text-title-sm font-bold tabular-nums text-foreground">
              {positionPreisOffen ? 'auf Anfrage' : formatCents(positionTotal)}
            </span>
          </p>
        </div>
      </CardBody>
    </Card>
  );
}

/**
 * Formbild in der Auswahlkarte der Bauform (K19 bis K21). Kaufweg: Unter dem Produktbild steht „Symbolbild“
 * (Fusionslauf, LG14-1). Die Karte nennt die Bauform im Titel, darum ist das Bild für Screenreader ausgeblendet.
 */
function FormSymbolbild({ bild }: { bild: MediaImage }) {
  return (
    <span aria-hidden="true" className="block">
      <Image
        src={bild.url}
        alt=""
        width={bild.width ?? 1200}
        height={bild.height ?? 900}
        sizes="96px"
        className="aspect-[4/3] w-full object-contain mix-blend-multiply forced-colors:mix-blend-normal"
      />
      <span className="mt-1 block text-caption text-foreground-muted">Symbolbild</span>
    </span>
  );
}

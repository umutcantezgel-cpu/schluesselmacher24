/*
 * Brücke zwischen dem Konfigurator für gleichschließende Zylinder (Bestand) und dem Konfigurator-Kern
 * (E5-OPUS-02, G-28, KE5): Positionen mit Stückzahl werden zu Türen eines Schließplans, in dem jeder
 * Schlüssel jede Tür schließt. Damit gelten die Linkform und die Maßprüfung des Kerns; Preis, Prüfung der
 * Bestellung und Warenkorb bleiben beim Bestand (G9).
 *
 * Abbildung wie im Kern (planZuEntwurf): Ziehschutz an allen Türen ist die Option „ziehschutz“,
 * vorgemerkte Schlüssel sind die Antwort „später erweiterbar“. Hersteller und Komponenten trägt der
 * Link nicht; sie wählt, wer den Link öffnet.
 */

import { aktiveHersteller, herstellerName, masseZurFunktion, wirksameZusatzIds } from '@/lib/cylinder-rules';
import { formatMillimeter } from '@/lib/format';
import {
  KEINE_HERSTELLER_VORGABE,
  SCHUTZ_OPTION_ID,
  istGleichschliessung,
  pruefeMasse,
  schutzUmfang,
  type HerstellerSystem,
  type PlanTuer,
  type Schliessplan,
} from '@/lib/konfigurator';
import type { CylinderCatalog, CylinderComponentChoice, CylinderLineItem, CylinderOrderDraft } from '@/lib/types';
import { mengenZeilen } from '@/lib/zylindersystem/mengen-nachricht';

/** Übliche Größe einer Gleichschließung (G-28); bestellbar bleibt alles bis `maxCylinders` des Katalogs. */
export const SET_UEBLICH = { von: 2, bis: 10 } as const;

/** Der Zustand des Konfigurators, soweit ein Link ihn berührt (Form wie dort). */
export interface Zusammenstellung {
  items: CylinderLineItem[];
  keyCount: number;
  extraIds: string[];
  expandable: boolean | null;
  manufacturerId: string;
  components: CylinderComponentChoice[];
  /**
   * Herstellerwahl ohne Preiswirkung (FA-SHOP-04B), solange der Katalog keinen Hersteller anbietet:
   * Kennung eines Systems aus der Stammliste, `KEINE_HERSTELLER_VORGABE` oder leer (noch nicht gewählt).
   */
  herstellerAngabe: string;
}

/** Was ein Link mitbringt, dazu der Hinweis, wenn er Ziehschutz nur an einigen Türen verlangt. */
export interface LinkInhalt {
  items: CylinderLineItem[];
  keyCount: number;
  extraIds: string[];
  expandable: boolean | null;
  /** Schutz nur an einigen Türen gibt es hier nicht; dafür fragt der Kunde ein Angebot an. */
  schutzTeilweise: boolean;
}

/** Je Zylinder eine Tür „Zylinder n“, ein Schlüssel „Schlüssel“ für alle Türen. */
export function positionenZuPlan(
  items: CylinderLineItem[],
  keyCount: number,
  { extraIds = [], expandable = null }: { extraIds?: string[]; expandable?: boolean | null } = {},
): Schliessplan {
  const schutz = extraIds.includes(SCHUTZ_OPTION_ID);
  const einzeln = items.flatMap((item) => Array.from({ length: Math.max(0, item.qty) }, () => item));
  const tueren: PlanTuer[] = einzeln.map((item, i) => ({
    id: `t${i + 1}`,
    bezeichnung: `Zylinder ${i + 1}`,
    form: item.form,
    a: item.measureAMm,
    ...(item.measureBMm !== undefined ? { b: item.measureBMm } : {}),
    ...(item.functionId ? { funktionId: item.functionId } : {}),
    ...(schutz ? { optionen: [SCHUTZ_OPTION_ID] } : {}),
  }));
  return {
    version: 1,
    tueren,
    schluessel: [{ id: 's1', bezeichnung: 'Schlüssel', anzahl: keyCount, ...(expandable ? { reserve: 1 } : {}) }],
    berechtigungen: { s1: tueren.map((t) => t.id) },
  };
}

/** Bauform aktiv, Maße wählbar, Maß B nur bei zwei Maßen, Funktion zur Bauform: sonst keine Übernahme. */
function tuerPasst(t: PlanTuer, katalog: CylinderCatalog): boolean {
  const form = katalog.forms.find((f) => f.id === t.form && f.active);
  if (!form) return false;
  // Mit Gefahrenfunktion ohne 27 mm, wie in der Oberfläche und in der Kasse (REQ-23).
  const werte = masseZurFunktion(form, katalog.functions.find((fn) => fn.id === t.funktionId));
  if (!werte.includes(t.a)) return false;
  if (form.measures === 'beide' ? t.b === undefined || !werte.includes(t.b) : t.b !== undefined) return false;
  return !t.funktionId || katalog.functions.some((fn) => fn.id === t.funktionId && fn.active && fn.forms.includes(form.id));
}

/**
 * Plan aus einem Link zurück in Positionen: gleiche Türen werden wieder eine Position mit Stückzahl.
 * Nur Gleichschließungen, die der Bestand so bestellen kann (Bauform, Maße, Funktion, Höchstzahlen
 * des Katalogs); alles andere ergibt null. Eine Anlage mit Ebenen gehört in den Konfigurator für Schließanlagen.
 */
export function planZuPositionen(plan: Schliessplan, katalog: CylinderCatalog): LinkInhalt | null {
  if (!istGleichschliessung(plan) || plan.tueren.length > katalog.maxCylinders) return null;
  if (!plan.tueren.every((t) => tuerPasst(t, katalog))) return null;
  const keyCount = plan.schluessel.reduce((n, s) => n + s.anzahl, 0);
  if (keyCount < 1 || keyCount > katalog.maxKeys) return null;

  const gruppen = new Map<string, CylinderLineItem>();
  for (const t of plan.tueren) {
    const schluessel = `${t.form}|${t.a}|${t.b ?? ''}|${t.funktionId ?? ''}`;
    const vorhanden = gruppen.get(schluessel);
    if (vorhanden) {
      vorhanden.qty += 1;
      continue;
    }
    gruppen.set(schluessel, {
      uid: `position-${gruppen.size + 1}`,
      form: t.form,
      measureAMm: t.a,
      ...(t.b !== undefined ? { measureBMm: t.b } : {}),
      ...(t.funktionId ? { functionId: t.funktionId } : {}),
      qty: 1,
    });
  }
  const schutz = schutzUmfang(plan);
  const schutzAngeboten = katalog.extras.some((e) => e.id === SCHUTZ_OPTION_ID && e.active);
  return {
    items: [...gruppen.values()],
    keyCount,
    extraIds: schutz === 'alle' && schutzAngeboten ? [SCHUTZ_OPTION_ID] : [],
    expandable: plan.schluessel.some((s) => (s.reserve ?? 0) > 0) ? true : null,
    schutzTeilweise: schutz === 'einige',
  };
}

/**
 * Rückfragen der Maßprüfung des Kerns je Position (etwa sehr ungleiche Maße A und B). Sie halten nichts
 * auf; ob ein Maß wählbar ist, prüft weiter der Bestand.
 */
export function masseRueckfragen(items: CylinderLineItem[], katalog: CylinderCatalog): string[] {
  const plan: Schliessplan = {
    version: 1,
    tueren: items.map((item, i) => ({
      id: item.uid,
      bezeichnung: `Tür ${i + 1}`,
      form: item.form,
      a: item.measureAMm,
      ...(item.measureBMm !== undefined ? { b: item.measureBMm } : {}),
    })),
    schluessel: [],
    berechtigungen: {},
  };
  return pruefeMasse(plan, katalog).befunde.filter((b) => b.art === 'rueckfrage').map((b) => b.text);
}

/** Ganz unverändert seit dem Start (alle Felder, ohne Kennungen): dann darf ein Link ohne Rückfrage ersetzen. */
export function istStartzustand(jetzt: Zusammenstellung, start: Zusammenstellung): boolean {
  const vergleich = (z: Zusammenstellung) =>
    JSON.stringify({ ...z, items: z.items.map(({ uid: _uid, ...rest }) => (void _uid, rest)) });
  return vergleich(jetzt) === vergleich(start);
}

/** Zusammenstellung aus dem Link: ersetzt alles, auch Hersteller und Komponenten (die der Link nicht trägt). */
export function ausLink(inhalt: LinkInhalt, start: Zusammenstellung): Zusammenstellung {
  return { ...start, items: inhalt.items, keyCount: inhalt.keyCount, extraIds: inhalt.extraIds, expandable: inhalt.expandable };
}

/** Gewähltes System der Stammliste (FA-SHOP-04B); keins bei „keine Vorgabe“ oder ohne Wahl. */
export function gewaehltesSystem(z: Pick<Zusammenstellung, 'herstellerAngabe'>, systeme: HerstellerSystem[]): HerstellerSystem | undefined {
  if (!z.herstellerAngabe || z.herstellerAngabe === KEINE_HERSTELLER_VORGABE) return undefined;
  return systeme.find((s) => s.id === z.herstellerAngabe);
}

/**
 * Bestellentwurf aus dem Zwischenstand. Hersteller und Komponenten des Katalogs kommen nur hinein, wenn der
 * Katalog Hersteller anbietet (Preisregel des Bestands); sonst höchstens der Name eines gewählten Systems als
 * Angabe ohne Preiswirkung (FA-SHOP-04B).
 */
export function zuEntwurf(z: Zusammenstellung, katalog: CylinderCatalog, systeme: HerstellerSystem[] = []): CylinderOrderDraft {
  const expandable = z.expandable === true;
  const entwurf: CylinderOrderDraft = {
    items: z.items,
    keyCount: z.keyCount,
    extraIds: wirksameZusatzIds({ extraIds: z.extraIds, expandable }, katalog),
    expandable,
  };
  const angeboten = aktiveHersteller(katalog);
  if (angeboten.length > 0) {
    if (z.manufacturerId) {
      entwurf.manufacturerId = z.manufacturerId;
      const hersteller = angeboten.find((h) => h.id === z.manufacturerId);
      const components = z.components.filter((wahl) => wahl.qty >= 1 && hersteller?.components.some((k) => k.name === wahl.name));
      if (components.length > 0) entwurf.components = components;
    }
    return entwurf;
  }
  const system = gewaehltesSystem(z, systeme);
  if (system) entwurf.herstellerAngabe = system.name;
  return entwurf;
}

/** Auswahl für die Nachricht nach dem Dialog „Mehr als 20 Stück?“ (REQ-30, E-02), aufgebaut wie bei den Zylindersystemen. */
export function auswahlZeilen(entwurf: CylinderOrderDraft, katalog: CylinderCatalog): string[] {
  const hersteller = herstellerName(entwurf, katalog);
  return [
    ...(hersteller ? [`Hersteller: ${hersteller}`] : []),
    ...mengenZeilen(
      entwurf.items.map((item) => {
        const form = katalog.forms.find((f) => f.id === item.form)?.label ?? item.form;
        const funktion = katalog.functions.find((fn) => fn.id === item.functionId)?.label;
        const masse =
          item.measureBMm === undefined
            ? `Schlüsselseite ${formatMillimeter(item.measureAMm)}`
            : `außen ${formatMillimeter(item.measureAMm)}, innen ${formatMillimeter(item.measureBMm)}`;
        return [[form, funktion, masse].filter(Boolean).join(', '), item.qty];
      }),
    ),
  ];
}

/**
 * Weg in die Anfrage, wenn ein Preis nicht bestätigt ist (FA-SHOP-04B, Punkt 9): Anfrage zum Thema des
 * Konfigurators. Zylinder, Maße und Optionen nennt der Kunde dort selbst (`AnfrageWeg`).
 */
export const ALLGEMEINE_ANFRAGE = '/service-und-termin/anfrage?thema=gleichschliessende-zylinder';

/** Ausweg für eine Bauform, die der Katalog nicht führt (FA-15-03): Anfrage mit vorbelegtem Thema. */
export const ANDERE_BAUFORM_ANFRAGE = '/service-und-termin/anfrage?thema=gleichschliessende-zylinder&artikel=Andere%20Zylinder-Bauform';

/**
 * Knopf am Ende: mit bestätigten Preisen „In den Warenkorb“, sonst kein Bestellknopf, sondern der Weg in die
 * Anfrage (FA-SHOP-04B, Punkt 6).
 */
export function abschlussKnopf(preisOffen: boolean): { label: string; ziel: 'warenkorb' | 'anfrage' } {
  return preisOffen ? { label: 'Zusammenstellung als Anfrage schicken', ziel: 'anfrage' } : { label: 'In den Warenkorb', ziel: 'warenkorb' };
}

/** Ergebnis der Schrittprüfungen des Konfigurators. */
export interface AngabenPruefung {
  herstellerOk: boolean;
  cylindersOk: boolean;
  keysOk: boolean;
  erweiterungOk: boolean;
}

/**
 * Schrittprüfung der Zusammenfassung: Alle Angaben müssen vollständig sein. Ein unbestätigter Preis sperrt
 * hier nicht, denn der Knopf führt dann in die Anfrage statt in den Warenkorb (FA-SHOP-04B, Punkt 6).
 */
export function zusammenfassungBereit(p: AngabenPruefung): boolean {
  return p.herstellerOk && p.cylindersOk && p.keysOk && p.erweiterungOk;
}

/** Was der Knopf am Ende tut: bei offenem Preis nie der Warenkorb, sondern der Weg in die Anfrage (Punkt 6). */
export function abschlussAktion(preisOffen: boolean, anfrageHref: string): { art: 'warenkorb' } | { art: 'anfrage'; href: string } {
  return preisOffen ? { art: 'anfrage', href: anfrageHref } : { art: 'warenkorb' };
}

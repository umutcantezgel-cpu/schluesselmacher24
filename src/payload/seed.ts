/**
 * Überträgt die Inhalte aus `content/*.json` in die Datenbank (Aufruf über
 * `src/scripts/seed.ts`, bei jedem Produktions-Build nach den Migrationen).
 *
 * Eintrag für Eintrag nach seinem natürlichen Schlüssel (Route, Kennung,
 * Adresse, Datum, Titel — siehe `seed()` unten):
 *
 * - Neue Einträge aus `content/*.json` werden angelegt. Ausgenommen sind
 *   Beispiel-Einträge (Codelinien und Standardartikel mit `example: true`):
 *   Musterdaten kommen nie in eine Datenbank (A-046, src/lib/beispiele.ts).
 * - Vorhandene werden nie überschrieben — außer beim Startwert-Abgleich.
 * - Gelöschte kommen nicht wieder: Je Sammlung führt der Vermerk
 *   `sm24:seed-schluessel:<name>` alle Schlüssel, die schon einmal angelegt
 *   waren. Beim ersten Lauf nach dem Umbau entsteht die Liste aus den
 *   Schlüsseln in der Datenbank und — war die Sammlung schon übernommen —
 *   denen des Schnappschusses `content/startwerte/2026-10-25/` (Livegang).
 *
 * Startwert-Abgleich: Für ausgewählte Textfelder (`abgleich`) gilt: Steht in
 * der Datenbank noch genau ein früherer Startwert, übernimmt der Seed den
 * aktuellen Text aus `content/*.json`. Hat der Betrieb den Text geändert,
 * bleibt seiner. Frühere Startwerte sind die Schnappschüsse unter
 * `content/startwerte/<Datum>/` und jeder Wert, den der Seed selbst angelegt
 * oder abgeglichen hat (Prüfsumme im Vermerk `sm24:seed-stand:<name>`). So
 * erreichen spätere Textänderungen in `content/*.json` die Produktion von
 * selbst. Einträge mit offenem Entwurf oder im Papierkorb bleiben unberührt.
 *
 * Globals werden einmal übernommen; danach füllt der Seed nur neue Felder,
 * die noch leer sind (`GLOBAL_ERGAENZUNGEN`). Ausnahmen: die Erklärtexte
 * (FA-INHALT-06): je System und Baustein eine Zeile mit Startwert-Abgleich je
 * Textfeld, siehe `erklaertexteUebernehmen`; und der Schalter „Preise bestätigt
 * (bestellbar)“ der Zylindersysteme, der einem neuen Startwert nur bei nie
 * gespeichertem, unberührtem Block folgt (A-122), siehe `freigabeAbgleichen`,
 * dazu bei ABUS Magtec die Preise und das Modell 2500 (A-202), siehe `magtecAbgleichen`,
 * dazu bei BKS PZ 88 der Zusatzschlüsselpreis und die entfallene Ausführung ohne
 * Gefahrenfunktion (REQ-23, REQ-26), siehe `pz88Abgleichen`; die Höchstzahl des
 * Zylinderkatalogs (E-02), siehe `hoechstzahlAbgleichen`; und die Beschreibungen
 * der Versandarten (E-12), siehe `versandAbgleichen`.
 */
import { createHash } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';

import type { CollectionSlug, Payload, Where } from 'payload';

import type { CollectionName, Collections } from '../lib/data/adapter';
import { ohneBeispiele } from '../lib/beispiele';
import { JsonFileAdapter } from '../lib/data/json-adapter';
import * as m from '../lib/data/payload-mapping';
import { ZYLINDERSYSTEME, blockGefuellt, zylindersystemeZuPayload, type ZylinderSystemName } from '../lib/data/zylindersysteme';
import {
  SCHLIESSSYSTEM_FELDER,
  ZUTRITTSBAUSTEIN_FELDER,
  erklaertexteMitStandard,
  erklaertexteZuPayload,
} from '../lib/data/systemerklaerungen';
import { ladeAbusMagtec } from '../lib/abus-magtec/laden';
import { ladeBksPz88 } from '../lib/bks-pz88/laden';
import { magtecAbgleich, pz88Abgleich, systemZuPflege, type SystemPflege } from '../lib/zylindersystem/pflege';
import { ortsstammUebernehmen, umfangAusUmgebung, type OrtsstammUmfang } from '../lib/orte/uebernahme';
import { altAufpreis, istVariantenKennung } from '../lib/versand/varianten';
import { hoechstzahlAbgleichen } from './hoechstzahl-abgleich';
import { versandAbgleich } from './versand-abgleich';

const context = { disableRevalidate: true };

/** Woher die aktuellen Inhalte kommen — Standard: `content/*.json`. */
export interface InhaltsQuelle {
  read<K extends CollectionName>(name: K): Promise<Collections[K]>;
}

/** Dateien eines Schnappschusses unter `content/startwerte/<Datum>/`. */
const STARTWERT_DATEIEN = {
  pricingGroups: 'pricing-groups.json',
  carKeyServices: 'car-key-services.json',
  pricingRules: 'service-pricing.json',
  vehicleMakes: 'vehicles.json',
  codeLines: 'code-lines.json',
  standardArticles: 'standard-articles.json',
  servicePages: 'service-pages.json',
  pages: 'seo.json',
  guides: 'guides.json',
  cities: 'cities.json',
  blockedDays: 'blocked-days.json',
  nachweise: 'nachweise.json',
  rubriken: 'rubriken.json',
  fahrzeugkatalog: 'fahrzeugkatalog.json',
  kategorien: 'kategorien.json',
  hersteller: 'hersteller.json',
  bauformen: 'bauformen.json',
  tutorials: 'tutorials.json',
} as const;

export type StartwertName = keyof typeof STARTWERT_DATEIEN;

/** Ein früherer Stand der Inhalte, je Sammlung die Einträge wie in `content/*.json`. */
export type Startwerte = Partial<Record<StartwertName, unknown[]>>;

export interface SeedOptionen {
  quelle?: InhaltsQuelle;
  /** Frühere Stände; Standard: alle Ordner unter `content/startwerte/`. */
  startwerte?: Startwerte[];
  /**
   * Ortsstamm (FA-PLATTFORM-03): „voll“, „stichprobe“ (Datenbanktests) oder „aus“. Standard: `SM24_ORTSSTAMM`,
   * sonst „voll“. Geschrieben wird nur, wenn sich der Stamm seit dem letzten Lauf geändert hat.
   */
  ortsstamm?: OrtsstammUmfang;
}

/** Liest alle Schnappschüsse unter `content/startwerte/`, ältester zuerst. */
export async function startwerteLesen(wurzel = path.join(process.cwd(), 'content', 'startwerte')): Promise<Startwerte[]> {
  let ordner: string[];
  try {
    ordner = (await fs.readdir(wurzel, { withFileTypes: true }))
      .filter((eintrag) => eintrag.isDirectory())
      .map((eintrag) => eintrag.name)
      .sort();
  } catch {
    return [];
  }
  const staende: Startwerte[] = [];
  for (const name of ordner) {
    const stand: Startwerte = {};
    for (const [sammlung, datei] of Object.entries(STARTWERT_DATEIEN) as [StartwertName, string][]) {
      try {
        stand[sammlung] = JSON.parse(await fs.readFile(path.join(wurzel, name, datei), 'utf8')) as unknown[];
      } catch {
        // Datei fehlt in diesem Stand — dann gibt es dort keine Startwerte.
      }
    }
    staende.push(stand);
  }
  return staende;
}

/* ---------- Werte vergleichen -------------------------------------------- */

type Daten = Record<string, unknown>;

/** Textfeld für den Startwert-Abgleich. */
interface AbgleichFeld {
  /** Pfad im Payload-Dokument, z. B. `seo.titel`. */
  pfad: string;
  /**
   * Bei Listen: die Textspalten je Zeile. Alles andere einer Zeile (Kennung,
   * Bild) bleibt beim Abgleich erhalten.
   */
  spalten?: string[];
  /**
   * Neues Feld eines schon angelegten Eintrags (etwa die Bereiche der Hersteller, FA-SHOP-04): Ist es
   * in der Datenbank leer und gibt es dafür noch keinen eigenen Stand, wird es mit dem Startwert
   * gefüllt. Danach gilt der Abgleich wie bei jedem Feld; leert der Betrieb es später, bleibt es leer.
   */
  leerErgaenzen?: boolean;
}

const SEO_ABGLEICH: AbgleichFeld[] = [
  { pfad: 'seo.titel' },
  { pfad: 'seo.beschreibung' },
  { pfad: 'seo.interneLinks', spalten: ['href', 'label'] },
];

/**
 * Varianten beim ersten Füllen: Aufpreis aus den bisherigen Feldern „versichert“ und „unversichert“
 * (Euro), wenn dort einer gepflegt ist. Andere Werte der Startliste bleiben.
 */
export function mitAltAufpreis(varianten: unknown, einsenden: unknown): unknown {
  if (!Array.isArray(varianten)) return varianten;
  const e = (einsenden && typeof einsenden === 'object' ? einsenden : {}) as Daten;
  const alt = { versichert: e.aufpreisVersichert, unversichert: e.aufpreisUnversichert };
  return varianten.map((zeile: Daten) => {
    const aufpreis = istVariantenKennung(zeile.kennung) ? altAufpreis(zeile.kennung, alt) : undefined;
    return typeof aufpreis === 'number' && Number.isFinite(aufpreis) && aufpreis > 0 ? { ...zeile, aufpreis } : zeile;
  });
}

function lesen(daten: unknown, pfad: string): unknown {
  return pfad.split('.').reduce<unknown>((wert, teil) => (wert && typeof wert === 'object' ? (wert as Daten)[teil] : undefined), daten);
}

function setzen(ziel: Daten, pfad: string, wert: unknown) {
  const teile = pfad.split('.');
  let knoten = ziel;
  for (const teil of teile.slice(0, -1)) {
    if (!knoten[teil] || typeof knoten[teil] !== 'object') knoten[teil] = {};
    knoten = knoten[teil] as Daten;
  }
  knoten[teile[teile.length - 1]] = wert;
}

/** Leer ist leer — `null`, `undefined` und `''` gelten als gleich. */
const normal = (wert: unknown) => (wert === undefined || wert === null || wert === '' ? null : wert);
/** Für die Ergänzung neuer Global-Felder: leer oder eine leere Liste. */
const leerOderLeereListe = (wert: unknown) => normal(wert) === null || (Array.isArray(wert) && wert.length === 0);

function vergleichswert(daten: unknown, feld: AbgleichFeld): unknown {
  const roh = lesen(daten, feld.pfad);
  if (!feld.spalten) return normal(roh);
  const spalten = feld.spalten;
  return (Array.isArray(roh) ? roh : []).map((zeile) =>
    Object.fromEntries(spalten.map((spalte) => [spalte, normal(lesen(zeile, spalte))])),
  );
}

const pruefsumme = (wert: unknown) => createHash('sha256').update(JSON.stringify(wert)).digest('hex').slice(0, 16);

/** Neue Zeilen mit den Texten aus dem Inhalt; Kennung und übrige Spalten der alten Zeile an gleicher Stelle bleiben. */
function zeilenAbgleichen(alt: unknown, neu: unknown, spalten: string[]): unknown[] {
  const vorher = Array.isArray(alt) ? (alt as Daten[]) : [];
  return (Array.isArray(neu) ? (neu as Daten[]) : []).map((zeile, index) => {
    const bisher = vorher[index];
    if (!bisher || typeof bisher !== 'object') return zeile;
    const texte = Object.fromEntries(spalten.map((spalte) => [spalte, zeile[spalte]]));
    return { ...bisher, ...texte };
  });
}

/* ---------- Übernahme ---------------------------------------------------- */

interface Plan<T> {
  /** Name im Vermerk, z. B. `seiten`. */
  name: string;
  collection: CollectionSlug;
  inhalt: T[];
  startwert: StartwertName;
  /** Natürlicher Schlüssel eines Inhalts. */
  schluessel: (item: T) => string;
  /** Derselbe Schlüssel aus dem gespeicherten Dokument. */
  dbSchluessel: (doc: Daten) => string | undefined;
  zuDaten: (item: T) => Daten;
  /** Nur Dokumente dieser Auswahl gehören zur Sammlung (z. B. Artikelart). */
  where?: Where;
  abgleich?: AbgleichFeld[];
  /** Schlüssel, die eine Datenmigration umbenannt hat: alt → neu. */
  umbenannt?: Record<string, string>;
}

type Stand = Record<string, Record<string, string>>;

/** Übernimmt neue Inhalte und gleicht Startwerte ab. Mehrfach aufrufbar. */
export async function inhalteUebernehmen(payload: Payload, optionen: SeedOptionen = {}): Promise<void> {
  const quelle: InhaltsQuelle = optionen.quelle ?? new JsonFileAdapter();
  const startwerte = optionen.startwerte ?? (await startwerteLesen());
  const vermerk = (name: string) => `sm24:seed:${name}`;
  const schluesselVermerk = (name: string) => `sm24:seed-schluessel:${name}`;
  const standVermerk = (name: string) => `sm24:seed-stand:${name}`;

  async function schonUebernommen(name: string, vorhanden: () => Promise<boolean>): Promise<boolean> {
    if (await payload.kv.has(vermerk(name))) return true;
    // Datenbanken aus der Zeit vor dem Vermerk: Inhalt vorhanden = übernommen.
    if (await vorhanden()) {
      await payload.kv.set(vermerk(name), { nachgetragen: true });
      return true;
    }
    return false;
  }

  /** Kennung → Datenbank-ID, für Verweise auf Preisgruppen und Leistungen. */
  async function kennungen(collection: CollectionSlug): Promise<Map<string, number>> {
    const { docs } = await payload.find({ collection, limit: 0, pagination: false, trash: true, depth: 0 });
    const ids = new Map<string, number>();
    for (const doc of docs as { id: number; kennung?: string | null }[]) {
      if (doc.kennung) ids.set(doc.kennung, doc.id);
    }
    return ids;
  }

  /** Schlüssel eines Startwert-Eintrags — nach einer Umbenennung der neue. */
  function startwertSchluessel<T>(plan: Plan<T>, item: unknown): string[] {
    const alt = plan.schluessel(item as T);
    const neu = plan.umbenannt?.[alt];
    return neu ? [alt, neu] : [alt];
  }

  async function bekannteSchluessel<T>(plan: Plan<T>, vorhanden: Map<string, Daten>): Promise<Set<string>> {
    const gespeichert = await payload.kv.get<{ schluessel: string[] }>(schluesselVermerk(plan.name));
    if (gespeichert) return new Set(gespeichert.schluessel);
    const bekannt = new Set(vorhanden.keys());
    // War die Sammlung schon übernommen, gelten auch die Einträge des
    // Livegang-Stands als angelegt — der Betrieb kann sie gelöscht haben.
    if (vorhanden.size > 0 || (await payload.kv.has(vermerk(plan.name)))) {
      for (const stand of startwerte) {
        for (const item of stand[plan.startwert] ?? []) {
          for (const schluessel of startwertSchluessel(plan, item)) bekannt.add(schluessel);
        }
      }
    }
    return bekannt;
  }

  /** Prüfsummen früherer Startwerte je Schlüssel und Feld. */
  function fruehereWerte<T>(plan: Plan<T>): Map<string, Map<string, Set<string>>> {
    const werte = new Map<string, Map<string, Set<string>>>();
    if (!plan.abgleich?.length) return werte;
    for (const stand of startwerte) {
      for (const item of stand[plan.startwert] ?? []) {
        let daten: Daten;
        try {
          daten = plan.zuDaten(item as T);
        } catch {
          continue; // Verweis aus einem alten Stand gibt es nicht mehr.
        }
        for (const schluessel of startwertSchluessel(plan, item)) {
          const jeFeld = werte.get(schluessel) ?? new Map<string, Set<string>>();
          for (const feld of plan.abgleich) {
            const summen = jeFeld.get(feld.pfad) ?? new Set<string>();
            summen.add(pruefsumme(vergleichswert(daten, feld)));
            jeFeld.set(feld.pfad, summen);
          }
          werte.set(schluessel, jeFeld);
        }
      }
    }
    return werte;
  }

  async function eintraegeUebernehmen<T>(plan: Plan<T>): Promise<void> {
    const { docs } = await payload.find({
      collection: plan.collection,
      where: plan.where,
      limit: 0,
      pagination: false,
      trash: true,
      depth: 0,
      // Neuester Stand je Dokument, auch ein offener Entwurf.
      draft: true,
    });
    const vorhanden = new Map<string, Daten>();
    for (const doc of docs as unknown as Daten[]) {
      const schluessel = plan.dbSchluessel(doc);
      if (schluessel !== undefined) vorhanden.set(schluessel, doc);
    }
    const bekannt = await bekannteSchluessel(plan, vorhanden);
    const stand = (await payload.kv.get<Stand>(standVermerk(plan.name))) ?? {};
    const frueher = fruehereWerte(plan);
    let angelegt = 0;
    let abgeglichen = 0;
    let warnungen = 0;

    const standMerken = (schluessel: string, daten: unknown) => {
      if (!plan.abgleich?.length) return;
      stand[schluessel] = Object.fromEntries(plan.abgleich.map((feld) => [feld.pfad, pruefsumme(vergleichswert(daten, feld))]));
    };

    // Passt ein Eintrag nicht mehr zum Bestand (etwa eine im Backend gelöschte
    // Preisgruppe), wird nur er übersprungen — ein Inhaltsproblem darf den
    // Produktions-Build nicht abbrechen.
    const uebersprungen = (schluessel: string, fehler: unknown) => {
      const grund = fehler instanceof Error ? fehler.message : String(fehler);
      console.warn(`  ${plan.name}: „${schluessel}“ übersprungen – ${grund}`);
      warnungen += 1;
    };

    for (const item of plan.inhalt) {
      const schluessel = plan.schluessel(item);
      const doc = vorhanden.get(schluessel);

      if (!doc) {
        // Schon einmal angelegt und inzwischen gelöscht: nicht wiederbeleben.
        if (bekannt.has(schluessel)) continue;
        try {
          const data = plan.zuDaten(item);
          await payload.create({ collection: plan.collection, data: data as never, draft: data._status === 'draft', context });
          bekannt.add(schluessel);
          standMerken(schluessel, data);
          angelegt += 1;
        } catch (fehler) {
          uebersprungen(schluessel, fehler);
        }
        continue;
      }

      bekannt.add(schluessel);
      // Papierkorb und offene Entwürfe gehören dem Betrieb.
      if (!plan.abgleich?.length || doc.deletedAt || doc._status === 'draft') continue;

      let neu: Daten;
      try {
        neu = plan.zuDaten(item);
      } catch (fehler) {
        uebersprungen(schluessel, fehler);
        continue;
      }
      const aenderung: Daten = {};
      const eigenerStand = { ...stand[schluessel] };
      for (const feld of plan.abgleich) {
        const summeNeu = pruefsumme(vergleichswert(neu, feld));
        const summeDb = pruefsumme(vergleichswert(doc, feld));
        if (summeDb === summeNeu) {
          eigenerStand[feld.pfad] = summeNeu;
          continue;
        }
        // Gibt es schon einen eigenen Stand, zählt nur er: Stellt der Betrieb einen
        // früheren Startwert bewusst wieder her, bleibt dieser stehen.
        const unveraendert = eigenerStand[feld.pfad] !== undefined
          ? eigenerStand[feld.pfad] === summeDb
          : frueher.get(schluessel)?.get(feld.pfad)?.has(summeDb)
            || (feld.leerErgaenzen === true && summeDb === pruefsumme(vergleichswert({}, feld)));
        if (!unveraendert) continue; // vom Betrieb geändert — bleibt
        const wert = feld.spalten
          ? zeilenAbgleichen(lesen(doc, feld.pfad), lesen(neu, feld.pfad), feld.spalten)
          : (lesen(neu, feld.pfad) ?? null);
        setzen(aenderung, feld.pfad, wert);
        eigenerStand[feld.pfad] = summeNeu;
      }
      if (Object.keys(aenderung).length) {
        try {
          await payload.update({ collection: plan.collection, id: doc.id as number, data: aenderung as never, context });
          abgeglichen += 1;
        } catch (fehler) {
          // Stand nicht fortschreiben, damit der nächste Lauf es erneut versucht.
          uebersprungen(schluessel, fehler);
          continue;
        }
      }
      stand[schluessel] = eigenerStand;
    }

    await payload.kv.set(schluesselVermerk(plan.name), { schluessel: [...bekannt].sort() });
    await payload.kv.set(standVermerk(plan.name), stand);
    const teile = [
      angelegt && `${angelegt} angelegt`,
      abgeglichen && `${abgeglichen} abgeglichen`,
      warnungen && `${warnungen} übersprungen`,
    ].filter(Boolean);
    console.log(`  ${plan.name}: ${teile.length ? teile.join(', ') : 'aktuell'}`);
  }

  async function globalUebernehmen(
    slug: keyof typeof GLOBAL_ERGAENZUNGEN,
    gefuellt: (doc: Record<string, unknown>) => boolean,
    daten: () => Promise<Record<string, unknown>>,
  ) {
    const doc = (await payload.findGlobal({ slug, depth: 0 })) as unknown as Record<string, unknown>;
    if (await schonUebernommen(slug, async () => gefuellt(doc))) {
      await globalErgaenzen(slug, doc, daten);
      await globalAbgleichen(slug, doc, daten);
      return;
    }
    await payload.updateGlobal({ slug, data: (await daten()) as never, context });
    await payload.kv.set(vermerk(slug), { uebernommen: true });
    for (const pfad of GLOBAL_EINMALIG[slug] ?? []) await payload.kv.set(einmalVermerk(slug, pfad), { uebernommen: true });
    console.log(`  ${slug}: übernommen`);
  }

  /** Vermerk für Felder, die der Seed nur einmal ergänzt (`GLOBAL_EINMALIG`). */
  const einmalVermerk = (slug: string, pfad: string) => `sm24:seed-einmal:${slug}.${pfad}`;

  /** Neue Felder eines schon übernommenen Globals: nur füllen, solange sie leer sind. */
  async function globalErgaenzen(
    slug: keyof typeof GLOBAL_ERGAENZUNGEN,
    doc: Record<string, unknown>,
    daten: () => Promise<Record<string, unknown>>,
  ) {
    const pfade = GLOBAL_ERGAENZUNGEN[slug];
    // Felder, die das Team bewusst leeren darf (A-166: leer = kein WhatsApp-Knopf), füllt der Seed nur ein einziges
    // Mal. Der Vermerk entsteht auch, wenn das Feld schon gefüllt ist; danach bleibt ein Leeren beim nächsten Deploy.
    const einmalig = new Set<string>(GLOBAL_EINMALIG[slug] ?? []);
    const erledigt = new Set<string>();
    for (const pfad of einmalig) if (await payload.kv.has(einmalVermerk(slug, pfad))) erledigt.add(pfad);
    const vermerken = async () => {
      for (const pfad of einmalig) if (!erledigt.has(pfad)) await payload.kv.set(einmalVermerk(slug, pfad), { ergaenzt: true });
    };
    // Eine leere Liste (neue Array-Felder wie einsenden.varianten) zählt hier als leer.
    const offen = pfade.filter((pfad) => !erledigt.has(pfad) && leerOderLeereListe(lesen(doc, pfad)));
    if (!offen.length) {
      await vermerken();
      console.log(`  ${slug}: bereits übernommen`);
      return;
    }
    const neu = await daten();
    const aenderung: Daten = {};
    for (const pfad of offen) {
      let wert = lesen(neu, pfad);
      // Einsende-Varianten (FA-SHOP-03): bisher gepflegte Aufpreise übernehmen, nicht still auf 0 setzen (G9).
      if (pfad === 'einsenden.varianten') wert = mitAltAufpreis(wert, lesen(doc, 'einsenden'));
      if (!leerOderLeereListe(wert)) setzen(aenderung, pfad, wert);
    }
    if (Object.keys(aenderung).length) {
      await payload.updateGlobal({ slug, data: aenderung as never, context });
      console.log(`  ${slug}: ergänzt (${Object.keys(aenderung).join(', ')})`);
    }
    await vermerken();
  }

  /**
   * Startwert-Abgleich einzelner Felder eines übernommenen Globals (`GLOBAL_ABGLEICH`): Steht noch ein früherer
   * Startwert darin, folgt das Feld dem aktuellen Wert aus content/*.json. Was das Team gepflegt hat, bleibt.
   */
  async function globalAbgleichen(
    slug: keyof typeof GLOBAL_ERGAENZUNGEN,
    doc: Record<string, unknown>,
    daten: () => Promise<Record<string, unknown>>,
  ) {
    const felder = Object.entries(GLOBAL_ABGLEICH[slug] ?? {});
    if (!felder.length) return;
    const neu = await daten();
    const aenderung: Daten = {};
    const pfade: string[] = [];
    for (const [pfad, frueher] of felder) {
      const bestand = lesen(doc, pfad);
      const wert = lesen(neu, pfad);
      if (typeof wert !== 'string' || !wert.trim() || bestand === wert) continue;
      if (typeof bestand !== 'string' || !frueher.includes(bestand)) continue;
      setzen(aenderung, pfad, wert);
      pfade.push(pfad);
    }
    if (!pfade.length) return;
    await payload.updateGlobal({ slug, data: aenderung as never, context });
    console.log(`  ${slug}: abgeglichen (${pfade.join(', ')})`);
  }

  /**
   * Erklärtexte (FA-INHALT-06): je System und Baustein eine Zeile im Global, Schlüssel ist die Kennung.
   * Fehlende Zeilen legt der Seed mit dem Startwert an; eine Zeile, die das Team entfernt hat, kommt nicht
   * wieder (dort gilt ohnehin der Standardtext). Je Textfeld gilt der Startwert-Abgleich: Steht noch der
   * Wert darin, den der Seed zuletzt geschrieben hat, folgt das Feld dem aktuellen Startwert aus
   * content/systemerklaerungen.json. Was das Team geändert oder geleert hat, bleibt.
   */
  async function erklaertexteUebernehmen() {
    const slug = 'systemerklaerungen';
    const doc = (await payload.findGlobal({ slug, depth: 0 })) as unknown as Daten;
    const start = erklaertexteZuPayload(erklaertexteMitStandard(await quelle.read('systemerklaerungen'))) as unknown as Record<
      string,
      Daten[]
    >;
    const stand = (await payload.kv.get<Stand>(standVermerk(slug))) ?? {};
    const bekannt = new Set((await payload.kv.get<{ schluessel: string[] }>(schluesselVermerk(slug)))?.schluessel ?? []);
    /** Vergleichswert eines Felds: Text oder Liste der Stichpunkte, leer ist leer. */
    const wert = (zeile: Daten, feld: string) =>
      feld === 'stichpunkte'
        ? (Array.isArray(zeile.stichpunkte) ? (zeile.stichpunkte as Daten[]) : []).map((punkt) => normal(punkt?.text))
        : normal(zeile[feld]);
    const summen = (zeile: Daten, felder: readonly string[]) =>
      Object.fromEntries(felder.map((feld) => [feld, pruefsumme(wert(zeile, feld))]));
    let angelegt = 0;
    let abgeglichen = 0;
    const daten: Daten = {};

    for (const [liste, felder] of [
      ['schliesssysteme', SCHLIESSSYSTEM_FELDER],
      ['zutrittsbausteine', ZUTRITTSBAUSTEIN_FELDER],
    ] as const) {
      const vorhanden = Array.isArray(doc[liste]) ? (doc[liste] as Daten[]) : [];
      const vorlagen = start[liste] ?? [];
      const zeilen = vorhanden.map((zeile) => {
        const vorlage = vorlagen.find((v) => v.kennung === zeile.kennung);
        if (!vorlage) return zeile;
        const schluessel = `${liste}:${String(zeile.kennung)}`;
        bekannt.add(schluessel);
        const eigenerStand = { ...stand[schluessel] };
        const neu: Daten = { ...zeile };
        let geaendert = false;
        for (const feld of felder) {
          const summeNeu = pruefsumme(wert(vorlage, feld));
          const summeDb = pruefsumme(wert(zeile, feld));
          if (summeDb === summeNeu) {
            eigenerStand[feld] = summeNeu;
            continue;
          }
          // Nur was der Seed selbst geschrieben hat, folgt dem Startwert; alles andere gehört dem Team.
          if (eigenerStand[feld] !== summeDb) continue;
          neu[feld] = vorlage[feld];
          eigenerStand[feld] = summeNeu;
          geaendert = true;
        }
        stand[schluessel] = eigenerStand;
        if (geaendert) abgeglichen += 1;
        return neu;
      });
      for (const vorlage of vorlagen) {
        const schluessel = `${liste}:${String(vorlage.kennung)}`;
        if (vorhanden.some((zeile) => zeile.kennung === vorlage.kennung) || bekannt.has(schluessel)) continue;
        zeilen.push(vorlage);
        bekannt.add(schluessel);
        stand[schluessel] = summen(vorlage, felder);
        angelegt += 1;
      }
      daten[liste] = zeilen;
    }

    if (angelegt || abgeglichen) {
      try {
        await payload.updateGlobal({ slug, data: daten as never, context });
      } catch (fehler) {
        // Ein Inhaltsproblem darf den Produktions-Build nicht abbrechen; der nächste Lauf versucht es erneut.
        console.warn(`  ${slug}: nicht übernommen – ${fehler instanceof Error ? fehler.message : String(fehler)}`);
        return;
      }
    }
    await payload.kv.set(schluesselVermerk(slug), { schluessel: [...bekannt].sort() });
    await payload.kv.set(standVermerk(slug), stand);
    const teile = [angelegt && `${angelegt} angelegt`, abgeglichen && `${abgeglichen} abgeglichen`].filter(Boolean);
    console.log(`  ${slug}: ${teile.length ? teile.join(', ') : 'aktuell'}`);
  }

  const kennung = (doc: Daten) => (typeof doc.kennung === 'string' && doc.kennung ? doc.kennung : undefined);

  /**
   * Startwert-Abgleich des Schalters „Preise bestätigt (bestellbar)“ je Zylindersystem (A-121, A-122). Der Seed legt
   * das Global nur einmal an, danach gilt der Admin. Ein neuer Startwert des Schalters aus `content/*.json` kommt nur
   * an, solange niemand das Global gespeichert hat, seit der Seed es zuletzt geschrieben hat (Anlage oder letzter
   * Abgleich, `nieGespeichert`). Jedes Speichern im Admin — Haken gesetzt, herausgenommen, ein Betrag geändert —
   * friert den Schalter dauerhaft ein. Zusätzlich:
   * - Beim ersten Abgleich eines Systems (noch kein Stand im Vermerk) muss der Schalter auf einem früheren Startwert
   *   stehen (`FRUEHERE_FREIGABEN`) und der übrige Block (Beträge, Anzahlen, Preisstand, Ausführungen) genau dem
   *   Bestand gleichen.
   * - Danach muss der Schalter noch den Wert tragen, den der Seed zuletzt geschrieben hat.
   * Systeme ohne Schalter (BKS PZ 88) bleiben unberührt. Ist das Global im Admin geöffnet (Sperre), schreibt der Seed
   * nicht. Ein Fehler bricht den Produktions-Build nicht ab; der nächste Lauf versucht es erneut.
   */
  async function freigabeAbgleichen() {
    const slug = 'zylindersysteme';
    const doc = (await payload.findGlobal({ slug, depth: 0 })) as unknown as Daten;
    const vermerkt = await payload.kv.get<FreigabeStand>(standVermerk(slug));
    const stand: FreigabeStand = { systeme: { ...vermerkt?.systeme }, ...(vermerkt?.geschrieben ? { geschrieben: vermerkt.geschrieben } : {}) };
    const bestand: Record<ZylinderSystemName, SystemPflege> = {
      bksPz88: systemZuPflege(ladeBksPz88(await quelle.read('bksPz88'))),
      abusMagtec: systemZuPflege(ladeAbusMagtec(await quelle.read('abusMagtec'))),
    };
    const nieGespeichert = seitSeedUngespeichert(doc, stand.geschrieben);
    const aenderung: Daten = {};
    for (const name of Object.keys(ZYLINDERSYSTEME) as ZylinderSystemName[]) {
      const block = doc[name] as SystemPflege | undefined;
      const neu = bestand[name].preiseBestaetigt;
      if (typeof neu !== 'boolean' || !blockGefuellt(block)) continue;
      const db = block.preiseBestaetigt === true;
      const bisher = stand.systeme[name];
      // Warum der Schalter dem Bestand nicht folgen darf; null: er darf.
      const hindernis = !nieGespeichert
        ? 'das Global wurde im Admin gespeichert'
        : bisher !== undefined
          ? bisher === db
            ? null
            : 'der Schalter weicht vom Vermerk ab'
          : db !== neu && !(FRUEHERE_FREIGABEN[name] ?? []).includes(db)
            ? 'der Schalter steht nicht auf einem früheren Startwert'
            : gleichBisAufFreigabe(block, bestand[name])
              ? null
              : 'der Block weicht vom Bestand ab';
      if (db === neu) {
        // Einen unberührten Block übernimmt der Seed in seinen Stand; einen im Admin gesetzten Haken nicht.
        if (hindernis === null && bisher === undefined) stand.systeme[name] = neu;
        continue;
      }
      if (hindernis !== null) {
        console.log(`  ${slug}: Schalter ${name} bleibt, ${hindernis}`);
        continue;
      }
      aenderung[name] = { preiseBestaetigt: neu };
      stand.systeme[name] = neu;
    }
    if (Object.keys(aenderung).length) {
      try {
        // overrideLock: false — ist das Global gerade im Admin geöffnet, schreibt der Seed nicht dazwischen.
        const ergebnis = (await payload.updateGlobal({
          slug,
          data: aenderung as never,
          depth: 0,
          overrideLock: false,
          context,
        })) as unknown as Daten;
        if (typeof ergebnis.updatedAt === 'string') stand.geschrieben = ergebnis.updatedAt;
      } catch (fehler) {
        // Stand nicht fortschreiben, damit der nächste Lauf es erneut versucht.
        console.warn(`  ${slug}: Freigabe nicht abgeglichen – ${fehler instanceof Error ? fehler.message : String(fehler)}`);
        return;
      }
      console.log(`  ${slug}: Freigabe abgeglichen (${Object.keys(aenderung).join(', ')})`);
    }
    await payload.kv.set(standVermerk(slug), stand);
  }

  /**
   * BKS PZ 88 nach dem Meeting vom 21.12.2026: Der Zusatzschlüssel kostet 7,90 € statt 14,90 € (REQ-26), Doppelzylinder
   * ohne Gefahrenfunktion entfallen (REQ-23). Mit Datenbank gilt das Global, nicht die JSON-Datei; ohne diesen Abgleich
   * bliebe der alte Preis stehen, und die entfallene Zeile sperrte jedes Speichern im Admin. Der Preis folgt nur einmal
   * und nur vom früheren Startwert aus (Vermerk): Setzt der Inhaber danach wieder 14,90 €, bleibt es dabei.
   *
   * Läuft nach `freigabeAbgleichen`, weil das Schreiben `updatedAt` ändert. War das Global seit dem Seed ungespeichert,
   * zieht der Stand mit; hatte es jemand im Admin gespeichert, bleibt es für den Schalter „Preise bestätigt“ gespeichert.
   */
  async function pz88Abgleichen() {
    const slug = 'zylindersysteme';
    const preisVermerk = einmalVermerk(slug, 'bksPz88.schluesselPreis');
    const doc = (await payload.findGlobal({ slug, depth: 0 })) as unknown as Daten;
    const block = doc.bksPz88 as SystemPflege | undefined;
    if (!blockGefuellt(block)) return;
    const start = systemZuPflege(ladeBksPz88(await quelle.read('bksPz88')));
    const preisFolgt = !(await payload.kv.has(preisVermerk));
    const aenderung = pz88Abgleich(block, start, preisFolgt);
    if (aenderung) {
      const stand = (await payload.kv.get<FreigabeStand>(standVermerk(slug))) ?? { systeme: {} };
      const ungespeichert = seitSeedUngespeichert(doc, stand.geschrieben);
      try {
        const ergebnis = (await payload.updateGlobal({
          slug,
          data: { bksPz88: aenderung } as never,
          depth: 0,
          overrideLock: false,
          context,
        })) as unknown as Daten;
        if (ungespeichert && typeof ergebnis.updatedAt === 'string') {
          await payload.kv.set(standVermerk(slug), { ...stand, geschrieben: ergebnis.updatedAt });
        }
      } catch (fehler) {
        // Kein Vermerk, damit der nächste Lauf es erneut versucht (etwa wenn das Global im Admin geöffnet war).
        console.warn(`  ${slug}: BKS PZ 88 nicht abgeglichen – ${fehler instanceof Error ? fehler.message : String(fehler)}`);
        return;
      }
      console.log(`  ${slug}: BKS PZ 88 abgeglichen (${Object.keys(aenderung).join(', ')})`);
    }
    if (preisFolgt) await payload.kv.set(preisVermerk, { abgeglichen: true });
  }

  /**
   * ABUS Magtec nach der Vorgabe vom 30.12.2026 (A-202): neue Preise, Freilaufkupplung und das Modell 2500. Mit
   * Datenbank gilt das Global, nicht die JSON-Datei. Preise folgen einmal und nur vom früheren Startwert aus; der
   * Schalter „Preise bestätigt“ geht dabei einmal aus, bis der Inhaber die neuen Preise freigibt (`magtecAbgleich`).
   *
   * Läuft vor `freigabeAbgleichen` und `pz88Abgleichen`: Ohne die neuen Beträge lehnt das Global jedes Speichern ab.
   * War es seit dem Seed ungespeichert, zieht der Stand mit, und der Schalter folgt später wieder dem Startbestand.
   */
  async function magtecAbgleichen() {
    const slug = 'zylindersysteme';
    const vermerk = einmalVermerk(slug, 'abusMagtec.vorgabe-2026-12-30');
    const doc = (await payload.findGlobal({ slug, depth: 0 })) as unknown as Daten;
    const block = doc.abusMagtec as SystemPflege | undefined;
    if (!blockGefuellt(block)) return;
    const start = systemZuPflege(ladeAbusMagtec(await quelle.read('abusMagtec')));
    const einmal = !(await payload.kv.has(vermerk));
    const aenderung = magtecAbgleich(block, start, einmal);
    if (aenderung) {
      const stand = (await payload.kv.get<FreigabeStand>(standVermerk(slug))) ?? { systeme: {} };
      const ungespeichert = seitSeedUngespeichert(doc, stand.geschrieben);
      try {
        const ergebnis = (await payload.updateGlobal({
          slug,
          data: { abusMagtec: aenderung } as never,
          depth: 0,
          overrideLock: false,
          context,
        })) as unknown as Daten;
        if (ungespeichert && typeof ergebnis.updatedAt === 'string') {
          const systeme = aenderung.preiseBestaetigt === false ? { ...stand.systeme, abusMagtec: false } : stand.systeme;
          await payload.kv.set(standVermerk(slug), { systeme, geschrieben: ergebnis.updatedAt });
        }
      } catch (fehler) {
        // Kein Vermerk, damit der nächste Lauf es erneut versucht (etwa wenn das Global im Admin geöffnet war).
        console.warn(`  ${slug}: ABUS Magtec nicht abgeglichen – ${fehler instanceof Error ? fehler.message : String(fehler)}`);
        return;
      }
      console.log(`  ${slug}: ABUS Magtec abgeglichen (${Object.keys(aenderung).join(', ')})`);
    }
    if (einmal) await payload.kv.set(vermerk, { abgeglichen: true });
  }

  /** Versandarten mit DHL in der Beschreibung (E-12): nur wo noch die frühere Startfassung steht, siehe versand-abgleich.ts. */
  async function versandAbgleichen() {
    const slug = 'einstellungen';
    const { versand } = await payload.findGlobal({ slug, depth: 0 });
    const neu = versandAbgleich(versand ?? [], m.einstellungenZuPayload(await quelle.read('settings')).versand ?? []);
    if (!neu) return;
    try {
      // Ist das Global gerade im Admin geöffnet, schreibt der Seed nicht dazwischen; der nächste Lauf versucht es erneut.
      await payload.updateGlobal({ slug, data: { versand: neu }, depth: 0, overrideLock: false, context });
      console.log(`  ${slug}: Versandarten abgeglichen`);
    } catch (fehler) {
      console.warn(`  ${slug}: Versandarten nicht abgeglichen – ${fehler instanceof Error ? fehler.message : String(fehler)}`);
    }
  }

  async function seed() {
    console.log('Inhalte übernehmen …');

    await globalUebernehmen(
      'einstellungen',
      (d) => Boolean((d.firma as { marke?: string } | undefined)?.marke),
      async () => m.einstellungenZuPayload(await quelle.read('settings')) as unknown as Record<string, unknown>,
    );
    await versandAbgleichen();
    await globalUebernehmen(
      'zylinderkatalog',
      (d) => Boolean((d.bauformen as unknown[] | undefined)?.length),
      async () => m.zylinderkatalogZuPayload(await quelle.read('cylinderCatalog')) as unknown as Record<string, unknown>,
    );
    // Allgemeiner Konfigurator: Höchstzahl 20 statt 30 Zylinder (E-02).
    await hoechstzahlAbgleichen(payload, (await quelle.read('cylinderCatalog')).maxCylinders);
    // Preisregeln BKS PZ 88 und ABUS Magtec (B28-PZ88-02): Startwert exakt aus content/*.json, einmal;
    // danach gilt, was im Admin steht.
    await globalUebernehmen(
      'zylindersysteme',
      (d) => Object.keys(ZYLINDERSYSTEME).some((name) => blockGefuellt(d[name] as SystemPflege | undefined)),
      async () =>
        zylindersystemeZuPayload({
          bksPz88: ladeBksPz88(await quelle.read('bksPz88')),
          abusMagtec: ladeAbusMagtec(await quelle.read('abusMagtec')),
        }) as unknown as Record<string, unknown>,
    );
    // ABUS Magtec: neue Preise, Freilaufkupplung, Modell 2500 (A-202); vor den anderen Abgleichen dieses Globals.
    await magtecAbgleichen();
    // Schalter „Preise bestätigt (bestellbar)“: neuer Startwert nur bei unberührtem Block (A-121).
    await freigabeAbgleichen();
    // BKS PZ 88: Zusatzschlüssel 7,90 € und keine Ausführung ohne Gefahrenfunktion (REQ-23, REQ-26).
    await pz88Abgleichen();

    await eintraegeUebernehmen({
      name: 'preisgruppen',
      collection: 'preisgruppen',
      inhalt: await quelle.read('pricingGroups'),
      startwert: 'pricingGroups',
      schluessel: (g) => g.id,
      dbSchluessel: kennung,
      zuDaten: m.preisgruppeZuPayload,
      abgleich: [{ pfad: 'label' }, { pfad: 'beschreibung' }],
    });
    await eintraegeUebernehmen({
      name: 'autoschluessel-leistungen',
      collection: 'autoschluessel-leistungen',
      inhalt: await quelle.read('carKeyServices'),
      startwert: 'carKeyServices',
      schluessel: (s) => s.id,
      dbSchluessel: kennung,
      zuDaten: m.leistungZuPayload,
      abgleich: [{ pfad: 'label' }, { pfad: 'beschreibung' }],
    });
    const gruppen = await kennungen('preisgruppen');
    const leistungen = await kennungen('autoschluessel-leistungen');

    await eintraegeUebernehmen({
      name: 'preisregeln',
      collection: 'preisregeln',
      inhalt: await quelle.read('pricingRules'),
      startwert: 'pricingRules',
      schluessel: (r) => r.id,
      dbSchluessel: kennung,
      zuDaten: (r) => m.preisregelZuPayload(r, gruppen, leistungen),
      abgleich: [{ pfad: 'hinweis' }],
    });
    await eintraegeUebernehmen({
      name: 'fahrzeugmarken',
      collection: 'fahrzeugmarken',
      inhalt: await quelle.read('vehicleMakes'),
      startwert: 'vehicleMakes',
      // Die Adresse: Die Kennung umbenannter Marken bleibt in der Datenbank fest.
      schluessel: (v) => v.slug,
      dbSchluessel: (doc) => (typeof doc.slug === 'string' ? doc.slug : undefined),
      zuDaten: (v) => m.fahrzeugmarkeZuPayload(v, gruppen),
      abgleich: [{ pfad: 'intro' }],
      // Datenmigration 20261025 „leitfaden_daten“.
      umbenannt: { koda: 'skoda' },
    });
    // Shop-Kategorien und Hersteller (FA-SHOP-01) vor den Artikeln, damit deren Verweise aufgelöst werden.
    // Übergeordnete Kategorien werden über die Kennung verknüpft; der Startbestand hat nur Hauptkategorien.
    const vorhandeneKategorien = await kennungen('kategorien');
    const kategorienInhalt = await quelle.read('kategorien');
    await eintraegeUebernehmen({
      name: 'kategorien',
      collection: 'kategorien',
      inhalt: kategorienInhalt,
      startwert: 'kategorien',
      schluessel: (k) => k.id,
      dbSchluessel: kennung,
      zuDaten: (k) => m.kategorieZuPayload(k, vorhandeneKategorien),
      abgleich: [
        { pfad: 'name' },
        { pfad: 'beschreibung' },
        { pfad: 'hinweis' },
        { pfad: 'ziel' },
        { pfad: 'reihenfolge' },
        ...SEO_ABGLEICH,
      ],
    });
    // Zweiter Durchgang: In diesem Lauf neu angelegte Unterkategorien bekommen ihre übergeordnete
    // Kategorie, auch wenn diese erst im selben Lauf entstand. Bestehende Einträge bleiben, wie der
    // Betrieb sie eingeordnet hat.
    const kategorienIds = await kennungen('kategorien');
    for (const k of kategorienInhalt) {
      const id = kategorienIds.get(k.id);
      const elternId = k.eltern ? kategorienIds.get(k.eltern) : undefined;
      if (!id || !elternId || vorhandeneKategorien.has(k.id)) continue;
      try {
        const doc = await payload.findByID({ collection: 'kategorien', id, depth: 0 });
        if (doc.eltern != null) continue;
        await payload.update({ collection: 'kategorien', id, data: { eltern: elternId }, context });
      } catch (fehler) {
        const grund = fehler instanceof Error ? fehler.message : String(fehler);
        console.warn(`  kategorien: übergeordnete Kategorie für „${k.id}“ nicht gesetzt – ${grund}`);
      }
    }
    await eintraegeUebernehmen({
      name: 'hersteller',
      collection: 'hersteller',
      inhalt: await quelle.read('hersteller'),
      startwert: 'hersteller',
      schluessel: (h) => h.id,
      dbSchluessel: kennung,
      zuDaten: m.herstellerZuPayload,
      // Bereiche (FA-SHOP-04): bei schon angelegten Herstellern einmal mit den Startwerten füllen.
      abgleich: [{ pfad: 'einsatz' }, { pfad: 'bereiche', spalten: ['art', 'einsatz'], leerErgaenzen: true }],
    });
    // Bauformen der Gehäuse (FA-SHOP-02) vor den Artikeln, die sie auswählen. Umbau-Beispiele
    // kommen nie aus dem Seed: Sie brauchen echte Fotos (R4).
    await eintraegeUebernehmen({
      name: 'bauformen',
      collection: 'bauformen',
      inhalt: await quelle.read('bauformen'),
      startwert: 'bauformen',
      schluessel: (b) => b.id,
      dbSchluessel: kennung,
      zuDaten: m.bauformZuPayload,
      abgleich: [{ pfad: 'name' }, { pfad: 'reihenfolge' }],
    });
    const produktVerweise: m.ProduktVerweise = {
      kategorien: await kennungen('kategorien'),
      hersteller: await kennungen('hersteller'),
      bauformen: await kennungen('bauformen'),
      // Der Fahrzeugkatalog wird erst weiter unten übernommen; beim ersten Lauf ist die Karte leer,
      // Reihen-Verweise aus dem Inhalt entfallen dann (der Startbestand hat keine).
      fahrzeugreihen: await kennungen('fahrzeugreihen'),
    };

    await eintraegeUebernehmen({
      name: 'codelinien',
      collection: 'produkte',
      // Beispiel-Linien (Musterdaten) kommen nie in eine Datenbank, auch nicht mit SM24_BEISPIELE (A-046).
      // Schon angelegte bleiben unberührt: kein Löschen, kein Abgleich.
      inhalt: ohneBeispiele(await quelle.read('codeLines')),
      startwert: 'codeLines',
      schluessel: (l) => l.id,
      dbSchluessel: kennung,
      zuDaten: (l) => m.codeLineZuPayload(l, produktVerweise),
      where: { typ: { equals: 'code_key' } },
      abgleich: [
        { pfad: 'name' },
        { pfad: 'beschreibung' },
        { pfad: 'hersteller' },
        { pfad: 'profil' },
        { pfad: 'codeserie' },
        { pfad: 'einsatz' },
        { pfad: 'schluesseltyp' },
        { pfad: 'umfang' },
        { pfad: 'codeFormat' },
        { pfad: 'codeHinweis' },
        { pfad: 'fotoHinweis' },
        ...SEO_ABGLEICH,
      ],
    });
    await eintraegeUebernehmen({
      name: 'beispielartikel',
      collection: 'produkte',
      // Beispielartikel ebenso (A-046): nur echte Artikel werden angelegt.
      inhalt: ohneBeispiele(await quelle.read('standardArticles')),
      startwert: 'standardArticles',
      schluessel: (a) => a.id,
      dbSchluessel: kennung,
      zuDaten: (a) => m.standardartikelZuPayload(a, produktVerweise),
      where: { typ: { equals: 'standard' } },
      abgleich: [{ pfad: 'name' }, { pfad: 'beschreibung' }, { pfad: 'umfang' }, { pfad: 'lieferzeit' }, ...SEO_ABGLEICH],
    });
    await eintraegeUebernehmen({
      name: 'rubriken',
      collection: 'rubriken',
      inhalt: await quelle.read('rubriken'),
      startwert: 'rubriken',
      schluessel: (r) => r.id,
      dbSchluessel: kennung,
      zuDaten: m.rubrikZuPayload,
      // Datenmigration 20261115 „rubrik_nach_vorlage“ (FA-03): Die Leistung „Schlüssel nach Foto“ gibt es nicht mehr.
      umbenannt: { 'schluessel-nach-foto': 'schluessel-nach-vorlage' },
      abgleich: [
        { pfad: 'name' },
        { pfad: 'laienname' },
        { pfad: 'zusatz' },
        { pfad: 'erklaerung' },
        { pfad: 'ablauf', spalten: ['titel', 'text'] },
        // Hub des Inhabers (FA-SOFORT-05): Reihenfolge und Hub-Haken folgen künftigen Änderungen im Inhalt,
        // solange der Betrieb sie nicht selbst geändert hat. Bestehende Datenbanken setzt die Datenmigration
        // 20261115 „rubrik_symbole_fahrzeugklassen“ einmal auf die Reihenfolge des Inhabers.
        { pfad: 'reihenfolge' },
        { pfad: 'imHub' },
      ],
    });
    // Fahrzeugkatalog (A-009): Zeilen anlegen, gepflegte Angaben (Klonbarkeit, Transponder) nie überschreiben.
    // Generationen (FA-FAHRZEUGDB, A-089) kamen nach dem ersten Livegang-Stand: Bei einer schon angelegten
    // Reihe füllt sie der Seed, solange sie in der Datenbank leer sind; danach gilt der Abgleich wie bei jedem
    // Feld, eine vom Betrieb gepflegte oder geleerte Liste bleibt.
    await eintraegeUebernehmen({
      name: 'fahrzeugreihen',
      collection: 'fahrzeugreihen',
      inhalt: await quelle.read('fahrzeugkatalog'),
      startwert: 'fahrzeugkatalog',
      schluessel: (r) => r.id,
      dbSchluessel: kennung,
      zuDaten: m.fahrzeugreiheZuPayload,
      abgleich: [{ pfad: 'generationen', spalten: ['bezeichnung', 'baujahrVon', 'baujahrBis', 'quelle'], leerErgaenzen: true }],
    });
    await eintraegeUebernehmen({
      name: 'leistungsseiten',
      collection: 'leistungsseiten',
      inhalt: await quelle.read('servicePages'),
      startwert: 'servicePages',
      // Kennung statt Adresse: Gleiche Adressen gibt es in mehreren Bereichen.
      schluessel: (p) => p.id,
      dbSchluessel: kennung,
      zuDaten: m.leistungsseiteZuPayload,
      abgleich: [
        { pfad: 'titel' },
        { pfad: 'zusammenfassung' },
        { pfad: 'stichpunkte', spalten: ['text'] },
        { pfad: 'ctaHref' },
        { pfad: 'ctaLabel' },
        ...SEO_ABGLEICH,
      ],
    });
    await eintraegeUebernehmen({
      name: 'seiten',
      collection: 'seiten',
      inhalt: await quelle.read('pages'),
      startwert: 'pages',
      schluessel: (p) => p.route,
      dbSchluessel: (doc) => (typeof doc.route === 'string' ? doc.route : doc.route === null ? '' : undefined),
      zuDaten: m.seiteZuPayload,
      abgleich: [
        { pfad: 'headline' },
        { pfad: 'subline' },
        { pfad: 'intro' },
        { pfad: 'abschnitte', spalten: ['ueberschrift', 'text'] },
        { pfad: 'faq', spalten: ['frage', 'antwort'] },
        ...SEO_ABGLEICH,
      ],
    });
    await eintraegeUebernehmen({
      name: 'ratgeber',
      collection: 'ratgeber',
      inhalt: await quelle.read('guides'),
      startwert: 'guides',
      schluessel: (g) => g.id,
      dbSchluessel: kennung,
      zuDaten: m.ratgeberZuPayload,
      abgleich: [
        { pfad: 'titel' },
        { pfad: 'auszug' },
        { pfad: 'abschnitte', spalten: ['ueberschrift', 'text'] },
        { pfad: 'naechsterSchritt.href' },
        { pfad: 'naechsterSchritt.label' },
        ...SEO_ABGLEICH,
      ],
    });
    // Tutorials (FA-INHALT-01) nach den Ratgebern, auf die sie verweisen. Unveröffentlichte bleiben Entwurf.
    const tutorialVerweise: m.TutorialVerweise = { ratgeber: await kennungen('ratgeber') };
    await eintraegeUebernehmen({
      name: 'tutorials',
      collection: 'tutorials',
      inhalt: await quelle.read('tutorials'),
      startwert: 'tutorials',
      schluessel: (t) => t.id,
      dbSchluessel: kennung,
      zuDaten: (t) => m.tutorialZuPayload(t, tutorialVerweise),
      abgleich: [
        { pfad: 'titel' },
        { pfad: 'kurzantwort' },
        { pfad: 'schritte', spalten: ['ueberschrift', 'text'] },
        ...SEO_ABGLEICH,
      ],
    });
    await eintraegeUebernehmen({
      name: 'einsatzgebiete',
      collection: 'einsatzgebiete',
      inhalt: await quelle.read('cities'),
      startwert: 'cities',
      schluessel: (c) => c.id,
      dbSchluessel: kennung,
      zuDaten: m.einsatzgebietZuPayload,
      // Titel, Beschreibung und Verweise der Ortsseiten folgen den Startwerten, solange der Betrieb sie nicht geändert hat (FA-SEO-01B).
      // Der Gemeindeschlüssel (FA-PLATTFORM-03B) wird nur ergänzt, wo er noch leer ist.
      abgleich: [...SEO_ABGLEICH, { pfad: 'gemeindeschluessel', leerErgaenzen: true }],
    });
    await eintraegeUebernehmen({
      name: 'sperrtage',
      collection: 'sperrtage',
      inhalt: await quelle.read('blockedDays'),
      startwert: 'blockedDays',
      schluessel: (d) => d.date,
      dbSchluessel: (doc) => (typeof doc.datum === 'string' ? m.zeitpunktZuTag(doc.datum) : undefined),
      zuDaten: m.sperrtagZuPayload,
    });
    await eintraegeUebernehmen({
      name: 'nachweise',
      collection: 'nachweise',
      inhalt: NACHWEISE,
      startwert: 'nachweise',
      schluessel: (n) => String(n.titel),
      dbSchluessel: (doc) => (typeof doc.titel === 'string' ? doc.titel : undefined),
      zuDaten: (n) => n,
    });
    // Ortsstamm (FA-PLATTFORM-03): alle Gemeinden als Stammdaten, in Stapeln, ohne eine Seite anzulegen.
    await ortsstammUebernehmen(payload, { umfang: optionen.ortsstamm ?? umfangAusUmgebung() });
    await globalUebernehmen(
      'richtwerte',
      (d) => Boolean((d.tuerAbsicherung as { tuerarten?: unknown[] } | undefined)?.tuerarten?.length),
      async () => RICHTWERTE,
    );
    // Erklärtexte der Schließsysteme und Zutrittsbausteine (FA-INHALT-06).
    await erklaertexteUebernehmen();

    console.log('Fertig.');
  }

  await seed();
}

/**
 * Neue Felder schon übernommener Globals, die der Seed füllt, solange sie
 * leer sind. Gepflegte Werte bleiben unberührt.
 */
const GLOBAL_ERGAENZUNGEN = {
  einstellungen: [
    'buchung.erinnerungTageVorher',
    'buchung.eigenbereich.bezeichnung',
    'buchung.eigenbereich.postleitzahlen',
    'einsenden.portoVersichert',
    'einsenden.portoUnversichert',
    'einsenden.haftungVersichert',
    'einsenden.portoStand',
    'einsenden.varianten',
    'erreichbarkeit.kernaussage',
    'erreichbarkeit.zeilen',
    // A-166: Die Datenbank der Produktion bestand vor dem Feld; ohne Ergänzung bliebe der WhatsApp-Knopf aus.
    'firma.whatsapp',
    // REQ-42: Der Text zum Eigenprofil fehlt hier mit Absicht, ihn schreibt nur der Inhaber.
    'schliessanlagen.profil',
  ],
  zylinderkatalog: [] as string[],
  zylindersysteme: [] as string[],
  richtwerte: [] as string[],
} satisfies Record<'einstellungen' | 'zylinderkatalog' | 'zylindersysteme' | 'richtwerte', string[]>;

/** Teilmenge von `GLOBAL_ERGAENZUNGEN`, die der Seed nur einmal füllt: Leer ist dort eine Entscheidung des Teams. */
const GLOBAL_EINMALIG: Partial<Record<keyof typeof GLOBAL_ERGAENZUNGEN, string[]>> = { einstellungen: ['firma.whatsapp'] };

/**
 * Felder schon übernommener Globals mit Startwert-Abgleich: je Pfad die früheren Startwerte aus content/*.json.
 * A-180: Steuerdaten nach Vorgabe des Inhabers vom 15.12.2026 (USt-IdNr. ohne Leerzeichen, Steuernummer mit
 * Schrägstrichen); die Datenbank der Produktion trug noch die Werte vom ersten Livegang.
 */
const GLOBAL_ABGLEICH: Partial<Record<keyof typeof GLOBAL_ERGAENZUNGEN, Record<string, readonly string[]>>> = {
  einstellungen: {
    'firma.ustId': ['DE 282140471'],
    'firma.steuernummer': ['03986300160'],
  },
  // M-2112: Der Messhinweis nennt den höchsten Überstand am Beschlag. Mit Datenbank liest die Seite den Text von dort.
  zylinderkatalog: {
    'messInfo.text': [
      'Gemessen wird immer von der Mitte der Stulpschraube bis zum äußeren Ende des Zylinders — einmal nach '
        + 'außen (Maß A) und einmal nach innen (Maß B). Messen Sie den eingebauten Zylinder oder legen Sie den '
        + 'ausgebauten Zylinder an ein Lineal. Ein zu kurzer Zylinder lässt sich nicht sicher schließen, ein zu '
        + 'langer steht vor und lässt sich leichter angreifen.',
      'Gemessen wird immer von der Mitte der Stulpschraube bis zum äußeren Ende des Zylinders, einmal nach '
        + 'außen (Maß A) und einmal nach innen (Maß B). Messen Sie den eingebauten Zylinder oder legen Sie den '
        + 'ausgebauten Zylinder an ein Lineal. Ein zu kurzer Zylinder lässt sich nicht sicher schließen, ein zu '
        + 'langer steht vor und lässt sich leichter angreifen.',
    ],
  },
};

/**
 * Frühere Startwerte des Schalters „Preise bestätigt (bestellbar)“ (A-121): ABUS Magtec stand vom ersten Bestand
 * (28.11.2026, B28-MAGTEC-01) bis A-121 auf `false`. Nur wer noch einen davon trägt, folgt beim ersten Abgleich.
 */
const FRUEHERE_FREIGABEN: Partial<Record<ZylinderSystemName, boolean[]>> = { abusMagtec: [false] };

/**
 * Vermerk `sm24:seed-stand:zylindersysteme`: je System der Schalterwert, den der Seed zuletzt geschrieben oder als
 * unberührt übernommen hat, und `geschrieben` — `updatedAt` nach dem letzten Schreiben des Seeds.
 */
export type FreigabeStand = { systeme: Partial<Record<ZylinderSystemName, boolean>>; geschrieben?: string };

/**
 * Bei der Anlage eines Globals setzt Payload `updatedAt` und `createdAt` in zwei Schritten (die Operation setzt
 * `updatedAt`, `@payloadcms/drizzle` createGlobal danach `createdAt`); beide können um Millisekunden auseinanderliegen.
 * Ein Speichern im Admin liegt immer später, nach Build und Anmeldung.
 */
const ANLAGE_SPIELRAUM_MS = 1000;

/**
 * Hat seit dem letzten Schreiben des Seeds niemand das Global gespeichert? Nach einem eigenen Abgleich zählt genau
 * dessen `updatedAt` (`geschrieben`), sonst die Anlage (`createdAt`, mit `ANLAGE_SPIELRAUM_MS`).
 */
export function seitSeedUngespeichert(doc: { createdAt?: unknown; updatedAt?: unknown }, geschrieben?: string): boolean {
  const zeit = (wert: unknown) => (typeof wert === 'string' ? Date.parse(wert) : Number.NaN);
  const geaendert = zeit(doc.updatedAt);
  if (!Number.isFinite(geaendert)) return false;
  if (geschrieben) return geaendert === zeit(geschrieben);
  const angelegt = zeit(doc.createdAt);
  return Number.isFinite(angelegt) && Math.abs(geaendert - angelegt) <= ANLAGE_SPIELRAUM_MS;
}

/** Werte ohne Reihenfolge der Schlüssel, ohne leere Felder und ohne Zeilenkennungen der Datenbank. */
function blockVergleichswert(wert: unknown): unknown {
  if (Array.isArray(wert)) return wert.map(blockVergleichswert);
  if (!wert || typeof wert !== 'object') return wert;
  const eintraege = Object.entries(wert as Daten)
    .filter(([schluessel, inhalt]) => schluessel !== 'id' && inhalt !== null && inhalt !== undefined)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([schluessel, inhalt]) => [schluessel, blockVergleichswert(inhalt)]);
  return Object.fromEntries(eintraege);
}

/** Gleicht ein Block des Globals bis auf den Schalter „Preise bestätigt“ dem Bestand? */
export function gleichBisAufFreigabe(block: SystemPflege, bestand: SystemPflege): boolean {
  const ohneSchalter = (b: SystemPflege) => blockVergleichswert({ ...b, preiseBestaetigt: undefined });
  return pruefsumme(ohneSchalter(block)) === pruefsumme(ohneSchalter(bestand));
}

/**
 * Nachweise, auf die sich Aussagen der Seite stützen. Der Betreiber hat die
 * Fachkunde für Flucht- und Rettungswegtechnik bestätigt; das Dokument muss
 * noch hinterlegt werden.
 */
const NACHWEISE: Record<string, unknown>[] = [
  {
    titel: 'Flucht- und Rettungswegtechnik nach DIN EN 179 und DIN EN 1125',
    art: 'norm',
    status: 'bereithalten',
    beschreibung:
      'Grundlage für die Aussage auf der Seite „Tür- und Schließtechnik“: Bearbeitung und '
      + 'Instandhaltung von Panikschlössern und Paniktürverschlüssen. Bitte Zertifikat oder '
      + 'Schulungsnachweis hochladen und den Status auf „Liegt vor“ setzen.',
    oeffentlich: false,
  },
];

/** Aufbau der Orientierungsrechner — Beträge trägt der Betreiber ein. */
const RICHTWERTE: Record<string, unknown> = {
  platzhalter: true,
  tuerAbsicherung: {
    tuerarten: [
      { kennung: 'wohnungstuer', label: 'Wohnungseingangstür', beschreibung: 'Tür im Mehrfamilienhaus' },
      { kennung: 'haustuer', label: 'Hauseingangstür', beschreibung: 'Außentür eines Hauses' },
      { kennung: 'nebentuer', label: 'Neben- oder Kellertür', beschreibung: 'Keller, Garage, Hintereingang' },
      { kennung: 'gewerbetuer', label: 'Tür im Gewerbe', beschreibung: 'Büro, Laden, Lager' },
    ],
    massnahmen: [
      { kennung: 'zylinder', label: 'Profilzylinder mit Kopierschutz', beschreibung: 'Schutz gegen Aufbohren und Ziehen' },
      { kennung: 'schutzbeschlag', label: 'Schutzbeschlag', beschreibung: 'deckt den Zylinder von außen ab' },
      { kennung: 'zusatzschloss', label: 'Tür-Zusatzschloss', beschreibung: 'zweiter Verschlusspunkt' },
      { kennung: 'mehrfachverriegelung', label: 'Mehrfachverriegelung', beschreibung: 'mehrere Riegel über die Türhöhe' },
      { kennung: 'querriegel', label: 'Querriegelschloss', beschreibung: 'Riegel über die ganze Türbreite' },
    ],
  },
  serviceEinsatz: {
    leistungen: [
      { kennung: 'wartung-anlage', label: 'Wartung einer Schließanlage', einheit: 'je-tuer', beschreibung: 'Zylinder prüfen und pflegen' },
      { kennung: 'tuerschliesser', label: 'Türschließer einstellen', einheit: 'je-tuer', beschreibung: 'Schließgeschwindigkeit und Endschlag' },
      { kennung: 'zylindertausch', label: 'Zylinder tauschen', einheit: 'je-tuer', beschreibung: 'ohne Material' },
      { kennung: 'beratung', label: 'Beratung vor Ort', einheit: 'pauschal', beschreibung: 'Begehung und Empfehlung' },
    ],
  },
};

import 'server-only';

import { sql } from '@payloadcms/db-postgres';
import type { Payload, PayloadRequest, Where } from 'payload';
import { cache } from 'react';

import type { CollectionName, Collections, DataAdapter } from './adapter';
import { DateienNichtZugeordnetFehler } from './dateien-nicht-zugeordnet';
import { JsonFileAdapter } from './json-adapter';
import { PayloadAdapter, payloadInstanz } from './payload-adapter';
import {
  vorgangAenderungZuPayload,
  vorgangZuPayload,
  vorgangZuSeite,
  type VorgangsAenderung,
} from './payload-mapping';
import { oeffentlicheEintraege } from '@/lib/beispiele';
import { FESTARTIKEL, mitFestartikeln } from '@/lib/festartikel';
import { RATGEBER_BEITRAEGE } from '@/lib/ratgeber/beitraege';
import { buildRecordId, buildReference, counterKey, nextSequenceFromExisting } from '@/lib/reference';
import { bauformenSortiert, fahrzeugteile, umbauBeispieleFuer, type Fahrzeugartikel } from './fahrzeugteile';
import { herstellerSortiert, kategorieAufloesen, kategorienSortiert, sichtbareKategorien, type KategorieTreffer } from './shop';
import { tutorialsFuer, veroeffentlichteTutorials } from '@/lib/tutorials/tutorials';
import type {
  AppointmentInfo,
  FahrzeugReihe,
  GehaeuseBauform,
  RecordKind,
  Rubrik,
  ShopHersteller,
  ShopKategorie,
  Tutorial,
  TutorialOrt,
  UmbauBeispiel,
  UmbauEinsatz,
} from '@/lib/types';
import { mitDatenbank } from '@/lib/umgebung';
import { ladeBksPz88 } from '@/lib/bks-pz88/laden';
import type { BksPz88Daten } from '@/lib/bks-pz88/typen';
import { ladeAbusMagtec } from '@/lib/abus-magtec/laden';
import type { AbusMagtecDaten } from '@/lib/abus-magtec/typen';
import type { Vorgaenge } from '@/payload-types';
import { erklaertexteMitStandard, type Erklaertexte } from './systemerklaerungen';
import { bildstellenGeprueft, type Bildstellenfotos } from './bildstellen';

export type { CollectionName, Collections, DataAdapter, VorgangsAenderung };

/**
 * Aktive Datenschicht: Payload (Datenbank). Mit `SM24_DATA=json` liest die
 * Seite stattdessen die JSON-Dateien unter `content/` — nur für Notfälle und
 * Werkzeuge ohne Datenbank.
 */
const useJson = !mitDatenbank();
const adapter: DataAdapter = useJson ? new JsonFileAdapter() : new PayloadAdapter();

/** Leistungen, die der Betrieb nicht mehr anbietet (REQ-53, 21.12.2026); ihre Adressen leitet next.config.ts weiter. */
const ENTFALLENE_LEISTUNGEN: ReadonlySet<string> = new Set(['sicherheitstechnik/panik-und-alarmtaster']);

/** Je Anfrage wird jede Sammlung höchstens einmal gelesen. */
const readCached = cache((name: CollectionName) => adapter.read(name));

/**
 * Sammlung, wie die öffentliche Seite sie sieht. Codelinien und Standardartikel
 * kommen ohne Beispiel-Einträge, Standardartikel zusätzlich mit den Festartikeln (A-124) (A-046, src/lib/beispiele.ts): Listen, Detailseiten,
 * Sitemap, Strukturdaten, Warenkorb und Bestellung lesen alle hierüber und kennen
 * Beispiele deshalb nicht. Nur mit `SM24_BEISPIELE=1` (Tests) bleiben sie drin.
 */
export async function getCollection<K extends CollectionName>(name: K): Promise<Collections[K]> {
  const inhalt = await readCached(name);
  if (name === 'standardArticles') {
    // Festartikel (A-124) gelten auch ohne Datenbank; ein gepflegter Artikel gleicher Kennung geht vor.
    const gepflegt = oeffentlicheEintraege(inhalt as Collections['standardArticles']);
    return mitFestartikeln(gepflegt, FESTARTIKEL) as Collections[K];
  }
  if (name === 'servicePages') {
    // Entfallene Leistungen (REQ-53) können in der Datenbank noch als aktiv stehen; die Seite kennt sie nicht mehr.
    return (inhalt as Collections['servicePages']).filter((s) => !ENTFALLENE_LEISTUNGEN.has(`${s.area}/${s.slug}`)) as Collections[K];
  }
  if (name === 'guides') {
    // Ratgeber aus dem Repo (M6) gelten auch ohne Datenbank; ein gepflegter Ratgeber gleicher Kennung geht vor.
    return mitFestartikeln(inhalt as Collections['guides'], RATGEBER_BEITRAEGE) as Collections[K];
  }
  if (name === 'codeLines') {
    return oeffentlicheEintraege(inhalt as Array<{ example?: boolean }>) as Collections[K];
  }
  return inhalt as Collections[K];
}

/* ---------- Häufige Abfragen ------------------------------------------- */

export async function getSettings() {
  return getCollection('settings');
}

/**
 * BKS PZ 88 (Paket B28-PZ88-01): Preisregeln, Ausführungen und Hinweise der Preisliste, geprüft und
 * typisiert. Seiten, Warenkorb, Kasse und Bestellprüfung lesen nur hierüber.
 */
export async function getBksPz88(): Promise<BksPz88Daten> {
  return ladeBksPz88(await getCollection('bksPz88'));
}

/**
 * ABUS Magtec.1500 (Paket B28-MAGTEC-01): Preisraster, Ausführungen, Hinweise und der Schalter
 * „Preise bestätigt“ aus dem Briefing, geprüft und typisiert. Seiten, Warenkorb, Kasse, Anfrage und
 * Bestellprüfung lesen nur hierüber; die Freigabe der Preise ist so nur ein Datenwechsel.
 */
export async function getAbusMagtec(): Promise<AbusMagtecDaten> {
  return ladeAbusMagtec(await getCollection('abusMagtec'));
}

/**
 * Erklärtexte der Schließsysteme (/schliessanlagen) und der Zutrittsbausteine (/elektronische-zutrittsloesungen),
 * Paket FA-INHALT-06. Je Feld gilt der gepflegte Text, leer heißt Standardtext. Ohne Datenbank liest die Seite
 * content/systemerklaerungen.json; scheitert das Lesen, gelten die Standardtexte: Die Seite bricht nie.
 * Im `try` steht nur das Lesen der Daten, keine Anfrage-Funktion von Next.js (headers, cookies, notFound).
 */
export async function getSystemerklaerungen(): Promise<Erklaertexte> {
  try {
    return erklaertexteMitStandard(await getCollection('systemerklaerungen'));
  } catch (fehler) {
    console.warn(
      'Erklärtexte nicht lesbar, es gelten die Standardtexte:',
      fehler instanceof Error ? fehler.message : String(fehler),
    );
    return erklaertexteMitStandard(null);
  }
}

/**
 * Fotos der fest gezeichneten Bildstellen (Paket FA-INHALT-04) aus dem Global „Bildstellen“: Schlüssel → Foto.
 * Die Seiten reichen das Foto mit `mitFoto` an ihre Bildstelle. Ohne Datenbank, ohne Eintrag oder bei einem
 * Lesefehler ist die Zuordnung leer, und jede Stelle zeigt ihre Zeichnung: Die Seite bricht nie.
 * Im `try` steht nur das Lesen der Daten, keine Anfrage-Funktion von Next.js.
 */
export async function getBildstellen(): Promise<Bildstellenfotos> {
  try {
    return bildstellenGeprueft(await getCollection('bildstellen'));
  } catch (fehler) {
    console.warn(
      'Bildstellen nicht lesbar, es gelten die Zeichnungen:',
      fehler instanceof Error ? fehler.message : String(fehler),
    );
    return {};
  }
}

export async function getVehicleMakes() {
  return getCollection('vehicleMakes');
}

export async function getVehicleMake(slug: string) {
  const makes = await getVehicleMakes();
  return makes.find((m) => m.slug === slug) ?? null;
}

export async function getVehicleModel(makeSlug: string, modelSlug: string) {
  const make = await getVehicleMake(makeSlug);
  if (!make) return null;
  const model = make.models.find((m) => m.slug === modelSlug);
  return model ? { make, model } : null;
}

export async function getCodeLines(onlyActive = true) {
  const lines = await getCollection('codeLines');
  return onlyActive ? lines.filter((l) => l.active) : lines;
}

export async function getCodeLine(slug: string) {
  const lines = await getCollection('codeLines');
  return lines.find((l) => l.slug === slug) ?? null;
}

export async function getServicePages(area?: string) {
  const items = await getCollection('servicePages');
  const active = items.filter((s) => s.active);
  return area ? active.filter((s) => s.area === area) : active;
}

export async function getServicePage(area: string, slug: string) {
  const items = await getCollection('servicePages');
  return items.find((s) => s.area === area && s.slug === slug && s.active) ?? null;
}

/** Rubriken, die nicht aus sind, nach Reihenfolge (Navigation, Sitemap, Rubrikseiten). */
export async function getRubriken(): Promise<Rubrik[]> {
  const items = await getCollection('rubriken');
  return items.filter((r) => r.status !== 'aus').sort((a, b) => a.reihenfolge - b.reihenfolge);
}

/** Kacheln des Intent-Hubs: live geschaltet und für den Hub vorgesehen, Reihenfolge nach G-03. */
export async function getHubRubriken(): Promise<Rubrik[]> {
  return (await getRubriken()).filter((r) => r.status === 'live' && r.imHub);
}

/** Sichtbare Reihen des Fahrzeugkatalogs, nach Marke und Reihe (A-009). */
export async function getFahrzeugkatalog(): Promise<FahrzeugReihe[]> {
  const reihen = await getCollection('fahrzeugkatalog');
  return reihen.filter((r) => r.sichtbar).sort((a, b) => a.marke.localeCompare(b.marke, 'de') || a.reihe.localeCompare(b.reihe, 'de'));
}

export async function getRubrik(id: string): Promise<Rubrik | null> {
  return (await getRubriken()).find((r) => r.id === id) ?? null;
}

/* ---------- Shop-Kategorien und Hersteller (FA-SHOP-01) ------------------ */

/** Alle Shop-Kategorien nach Reihenfolge, auch verborgene (Backend, Import). */
export async function getKategorien(): Promise<ShopKategorie[]> {
  return kategorienSortiert(await getCollection('kategorien'));
}

/** Kategorien, die im Shop erscheinen (Haken gesetzt, auch bei allen übergeordneten). */
export async function getShopKategorien(): Promise<ShopKategorie[]> {
  return sichtbareKategorien(await getCollection('kategorien'));
}

/** Sichtbare Kategorie zu einer Adresse; eine frühere Adresse kommt als Weiterleitung zurück. */
export async function getKategorie(slug: string): Promise<KategorieTreffer | null> {
  return kategorieAufloesen(await getCollection('kategorien'), slug);
}

/** Hersteller-Stammliste nach Reihenfolge. */
export async function getHersteller(): Promise<ShopHersteller[]> {
  return herstellerSortiert(await getCollection('hersteller'));
}

/* ---------- Gehäuse, Ersatzteile und Umbau-Beispiele (FA-SHOP-02) -------- */

/** Bauformen der pflegbaren Liste nach Reihenfolge. */
export async function getBauformen(): Promise<GehaeuseBauform[]> {
  return bauformenSortiert(await getCollection('bauformen'));
}

/** Veröffentlichte Gehäuse und Ersatzteile mit Fahrzeugbezug (ohne Beispielartikel). */
export async function getFahrzeugteile(): Promise<Fahrzeugartikel[]> {
  return fahrzeugteile(await getCollection('standardArticles'));
}

/** Zeigbare Umbau-Beispiele für einen Bereich; ohne Beispiele eine leere Liste (kein Baustein). */
export async function getUmbauBeispiele(einsatz: UmbauEinsatz): Promise<UmbauBeispiel[]> {
  return umbauBeispieleFuer(await getCollection('umbauBeispiele'), einsatz);
}

export async function getGuides() {
  return getCollection('guides');
}

/* ---------- Tutorials (FA-INHALT-01) ------------------------------------ */

/**
 * Veröffentlichte Tutorials nach Reihenfolge. Ein Verweis auf einen Ratgeber, den es öffentlich nicht gibt,
 * entfällt; dann zählt das Tutorial als eigenständig.
 */
export const getTutorials = cache(async (): Promise<Tutorial[]> => {
  const [alle, ratgeber] = await Promise.all([getCollection('tutorials'), getGuides()]);
  const vorhanden = new Set(ratgeber.map((guide) => guide.slug));
  return veroeffentlichteTutorials(alle).map((tutorial) => {
    if (!tutorial.guideSlug || vorhanden.has(tutorial.guideSlug)) return tutorial;
    const ohne: Tutorial = { ...tutorial };
    delete ohne.guideSlug;
    return ohne;
  });
});

export async function getTutorial(slug: string): Promise<Tutorial | null> {
  return (await getTutorials()).find((tutorial) => tutorial.slug === slug) ?? null;
}

/** Veröffentlichte Tutorials für einen Ort (Leistungsseite oder Schritt eines Anfragewegs). */
export async function getTutorialsFuer(ort: TutorialOrt): Promise<Tutorial[]> {
  return tutorialsFuer(await getTutorials(), ort);
}

export async function getGuide(slug: string) {
  const items = await getGuides();
  return items.find((g) => g.slug === slug) ?? null;
}

/**
 * Veröffentlichte Ortsseiten mit Lage am Ortsstamm, geordnet nach der Priorität des Inhabers (FA-PLATTFORM-03B,
 * FA-09-04). Die Lage entscheidet über Indexierung und Sitemap (`stadtIndexierbar`). Der Stamm wird erst hier
 * geladen (dynamischer Import: stamm.ts liest selbst aus dieser Datenschicht).
 */
const ortsseitenCached = cache(async () => {
  const { ortsseitenAnreichern } = await import('@/lib/orte/stamm');
  return ortsseitenAnreichern(await getCollection('cities'));
});

export async function getCities() {
  return ortsseitenCached();
}

export async function getCity(slug: string) {
  const items = await getCities();
  return items.find((c) => c.slug === slug) ?? null;
}

/**
 * Pflegbarer Seiteninhalt für eine Route.
 * `route` ohne führenden Slash, die Startseite ist der leere String.
 */
export async function getPageContent(route: string) {
  const items = await getCollection('pages');
  return items.find((p) => p.route === route) ?? null;
}

/* ---------- Vorgänge ----------------------------------------------------- */

type Vorgang = Collections['records'][number];

/** Ein neuer Vorgang, bevor Nummer und Kennung feststehen. */
export type NeuerVorgang = Omit<Vorgang, 'id' | 'reference' | 'kind'>;

/**
 * Prüfung des Wunschtermins innerhalb der Anlage. `istFrei` erhält die
 * frisch gelesenen, nicht stornierten Vorgänge dieses Tages.
 */
export interface TerminSperre {
  /** ISO-Datum des Termins. */
  datum: string;
  istFrei: (termineDesTages: Vorgang[]) => boolean;
  /**
   * Höchstzahl offener, unbezahlter Termine je E-Mail-Adresse (Schutz gegen
   * Kalenderblockaden). Gezählt werden nicht stornierte, nicht
   * abgeschlossene Termine ab `abDatum`, deren Zahlung offen oder
   * fehlgeschlagen ist, dazu Termine ohne Zeitfenster aus den letzten
   * `OHNE_ZEITFENSTER_STUNDEN` (Partnertermin, FA-KERN-05).
   */
  kunde?: KundenSperre;
}

/** Begrenzung offener, unbezahlter Termine je E-Mail-Adresse. */
export interface KundenSperre {
  email: string;
  hoechstensOffen: number;
  abDatum: string;
  /** Nur Termine im Status „neu“ zählen: ohne Online-Zahlung bleibt auch ein bestätigter Termin unbezahlt (E-08). */
  nurUnbearbeitete?: boolean;
}

/**
 * Termine ohne Zeitfenster (Partnertermin, FA-KERN-05) zählen so lange als offen, wie ihre Zahlung noch
 * angefangen werden kann; danach verfallen sie wie ein Termin in der Vergangenheit.
 */
export const OHNE_ZEITFENSTER_STUNDEN = 24;

export interface VorgangsAnlage {
  art: RecordKind;
  /** Jahr der Vorgangsnummer. */
  jahr: number;
  /** Baut den Vorgang, sobald seine Nummer feststeht. */
  aufbauen: (nummer: string) => NeuerVorgang;
  termin?: TerminSperre;
  /**
   * Begrenzung offener, unbezahlter Termine je E-Mail-Adresse für einen Termin ohne Zeitfenster (Partnertermin
   * mit Zahlung, FA-KERN-05). Mit Zeitfenster gilt `termin.kunde`.
   */
  kunde?: KundenSperre;
  /** Bindung an einen bestehenden Vorgang, geprüft und verknüpft in derselben Transaktion (B28-AUTO-01B). */
  ausgang?: AusgangsBindung;
}

/**
 * Bindet eine Anlage an einen bestehenden Vorgang (B28-AUTO-01B: der Termin aus der Freigabe einer kostenlosen
 * Autoschlüssel-Anfrage). In derselben Transaktion wie Nummer und Vorgang wird
 * 1. der Ausgangsvorgang zuerst gesperrt (`FOR UPDATE`) und danach frisch gelesen,
 * 2. `pruefen` aufgerufen; wirft es (`AnlageAbgelehntFehler`), wird alles zurückgerollt und keine Nummer verbraucht,
 * 3. nach dem Anlegen die Änderung aus `verknuepfen` an den Ausgangsvorgang geschrieben (etwa der Verweis auf den
 *    neuen Termin).
 * Zwei gleichzeitige Anlagen zum selben Ausgangsvorgang laufen so nacheinander; die zweite sieht in `pruefen` den
 * Verweis der ersten. Ohne Datenbank gilt dasselbe über die Warteschlange des Dateimodus (`jsonNacheinander`).
 */
export interface AusgangsBindung {
  /** Kennung des Ausgangsvorgangs. */
  vorgangId: string;
  /**
   * Prüft den frisch gelesenen, gesperrten Ausgangsvorgang (`null`, wenn es ihn nicht gibt) und wirft, wenn die
   * Anlage nicht zulässig ist. `nachNummer` liest einen weiteren Vorgang in derselben Transaktion. Andere
   * Funktionen der Datenschicht ruft `pruefen` nicht auf: Sie liefen außerhalb der Transaktion, im Dateimodus
   * warteten sie auf die eigene Warteschlange.
   */
  pruefen: (ausgang: Vorgang | null, nachNummer: (nummer: string) => Promise<Vorgang | null>) => void | Promise<void>;
  /** Änderung am Ausgangsvorgang, sobald der neue Vorgang mit Nummer feststeht; `null`: nichts zu ändern. */
  verknuepfen: (ausgang: Vorgang, neu: Vorgang) => VorgangsAenderung | null;
}

/** Zu dieser E-Mail-Adresse sind schon zu viele Termine ohne Zahlung offen. */
export class ZuVieleOffeneTermineFehler extends Error {
  constructor() {
    super('Zu dieser E-Mail-Adresse sind bereits mehrere unbezahlte Termine offen.');
    this.name = 'ZuVieleOffeneTermineFehler';
  }
}

/** Der Wunschtermin wurde vergeben, während der Kunde gebucht hat. */
export class TerminVergebenFehler extends Error {
  constructor(datum: string) {
    super(`Das Zeitfenster am ${datum} ist bereits vergeben.`);
    this.name = 'TerminVergebenFehler';
  }
}

/**
 * Liest alle Vorgänge. Für Seiten und Prüfungen gibt es gezielte Abfragen
 * (`getRecord`, `getRecordByReference`, `getAppointments`).
 */
export async function getRecords() {
  return readRecordsFresh();
}

export async function getRecord(id: string): Promise<Vorgang | null> {
  if (useJson) {
    return (await readRecordsFresh()).find((r) => r.id === id) ?? null;
  }
  // Die Datenbank vergibt ganze Zahlen — alles andere kann kein Vorgang sein.
  if (!/^\d{1,15}$/.test(id)) return null;
  const payload = await payloadInstanz();
  const doc = (await payload.findByID({
    collection: 'vorgaenge',
    id: Number(id),
    depth: 0,
    overrideAccess: true,
    disableErrors: true,
  })) as Vorgaenge | null;
  return doc ? vorgangZuSeite(doc) : null;
}

export async function getRecordByReference(reference: string): Promise<Vorgang | null> {
  // Vorgangsnummern werden immer in Großbuchstaben vergeben.
  const nummer = reference.trim().toUpperCase();
  if (!nummer) return null;
  if (useJson) {
    return (await readRecordsFresh()).find((r) => r.reference.toUpperCase() === nummer) ?? null;
  }
  const [treffer] = await vorgaengeFinden(await payloadInstanz(), { nummer: { equals: nummer } });
  return treffer ?? null;
}

/** Nicht stornierte Vorgänge mit Termin zwischen `von` und `bis` (ISO-Daten, jeweils einschließlich). */
export async function getAppointments(von: string, bis: string): Promise<Vorgang[]> {
  if (useJson) {
    return (await readRecordsFresh()).filter((r) => hatTerminImZeitraum(r, von, bis));
  }
  return vorgaengeFinden(await payloadInstanz(), terminImZeitraum(von, bis));
}

/**
 * Legt einen Vorgang an — mit lückenloser Nummer und, falls gewünscht,
 * erneut geprüftem Termin.
 *
 * Zähler, Terminprüfung und Vorgang liegen in einer Transaktion: Scheitert
 * ein Schritt, wird alles zurückgerollt und keine Nummer verbraucht. Wer
 * denselben Tag bucht, wartet auf die Sperre des anderen und sieht danach
 * dessen Termin.
 */
export async function vorgangAnlegen(anlage: VorgangsAnlage): Promise<Vorgang> {
  if (useJson) return jsonNacheinander(() => vorgangAnlegenOhneDatenbank(anlage));

  const payload = await payloadInstanz();
  return inTransaktion(payload, async (t) => {
    const { execute, req } = t;
    // Reihenfolge der Sperren: erst Ausgangsvorgang, dann Kunde, dann Tag — überall gleich, sonst droht eine
    // Verklemmung. Der Ausgangsvorgang (B28-AUTO-01B) bleibt bis zum Ende gesperrt: Eine zweite Anlage zu ihm
    // wartet hier und sieht danach den Verweis der ersten.
    let ausgang: Vorgang | null = null;
    if (anlage.ausgang) {
      ausgang = await vorgangSperren(payload, t, { vorgangId: anlage.ausgang.vorgangId });
      await anlage.ausgang.pruefen(ausgang, async (nummer) => {
        const [treffer] = await vorgaengeFinden(payload, { nummer: { equals: nummer.trim().toUpperCase() } }, req());
        return treffer ?? null;
      });
    }
    const kunde = anlage.termin?.kunde ?? (anlage.art === 'termin' ? anlage.kunde : undefined);
    if (kunde) {
      const email = kunde.email.trim().toLowerCase();
      const seit = new Date(Date.now() - OHNE_ZEITFENSTER_STUNDEN * 60 * 60 * 1000).toISOString();
      await execute(sql`SELECT pg_advisory_xact_lock(hashtext(${`sm24:termin-kunde:${email}`}))`);
      // Mit Zeitfenster ab heute; ohne Zeitfenster (Partnertermin) aus den letzten 24 Stunden.
      const { rows } = await execute(sql`
        SELECT count(*)::int AS anzahl FROM vorgaenge
        WHERE art = 'termin'
          AND lower(kontakt_email) = ${email}
          AND status NOT IN ('storniert', 'abgeschlossen')
          AND (status = 'neu' OR NOT ${kunde.nurUnbearbeitete === true}::boolean)
          AND zahlung_status IN ('offen', 'fehlgeschlagen')
          AND (
            termin_datum >= ${kunde.abDatum}
            OR ((termin_datum IS NULL OR termin_datum = '') AND created_at > ${seit})
          )
      `);
      if (Number(rows[0]?.anzahl ?? 0) >= kunde.hoechstensOffen) throw new ZuVieleOffeneTermineFehler();
    }
    if (anlage.termin) {
      const { datum, istFrei } = anlage.termin;
      await execute(sql`SELECT pg_advisory_xact_lock(hashtext(${`sm24:termin:${datum}`}))`);
      const tag = await vorgaengeFinden(payload, terminImZeitraum(datum, datum), req());
      if (!istFrei(tag)) throw new TerminVergebenFehler(datum);
    }

    const { rows } = await execute(sql`
      INSERT INTO sm24_zaehler (schluessel, wert)
      VALUES (${counterKey(anlage.art, anlage.jahr)}, 1)
      ON CONFLICT (schluessel) DO UPDATE SET wert = sm24_zaehler.wert + 1
      RETURNING wert
    `);
    const wert = Number(rows[0]?.wert);
    if (!Number.isSafeInteger(wert) || wert < 1) {
      throw new Error('Der Nummernzähler hat keinen gültigen Wert geliefert.');
    }

    const nummer = buildReference(anlage.art, anlage.jahr, wert);
    // Die Kennung vergibt die Datenbank beim Einfügen.
    const record: Vorgang = { ...anlage.aufbauen(nummer), id: '', reference: nummer, kind: anlage.art };
    const doc = (await payload.create({
      collection: 'vorgaenge',
      data: vorgangZuPayload(record),
      overrideAccess: true,
      depth: 0,
      req: req(),
    })) as Vorgaenge;
    const neu = vorgangZuSeite(doc);
    // Verweis am Ausgangsvorgang noch in derselben Transaktion: Termin und Verweis entstehen nur zusammen.
    const verknuepfung = anlage.ausgang && ausgang ? anlage.ausgang.verknuepfen(ausgang, neu) : null;
    if (ausgang && verknuepfung) await aenderungSchreiben(payload, t, ausgang, verknuepfung);
    return neu;
  });
}

/**
 * Legt einen fertigen Vorgang ohne Nummernvergabe an.
 * @deprecated Nur für Übernahmen und Werkzeuge. Neue Vorgänge über `vorgangAnlegen`.
 */
export async function appendRecord(record: Vorgang) {
  if (useJson) {
    return jsonNacheinander(async () => {
      const items = await readRecordsFresh();
      await adapter.write('records', [record, ...items]);
      return record;
    });
  }
  const payload = await payloadInstanz();
  const doc = (await payload.create({
    collection: 'vorgaenge',
    data: vorgangZuPayload(record),
    overrideAccess: true,
  })) as Vorgaenge;
  return vorgangZuSeite(doc);
}

/**
 * Schreibt den ganzen Vorgang zurück (gelesen, ergänzt, gespeichert — ohne
 * Sperre). Ändert in der Zwischenzeit ein Webhook oder das Team den Vorgang,
 * geht dessen Änderung verloren.
 * @deprecated Nur noch für bestehende Aufrufer. Neue Änderungen über `vorgangAendern`.
 */
export async function updateRecord(id: string, patch: Partial<Vorgang>) {
  if (useJson) {
    return jsonNacheinander(async () => {
      const items = await readRecordsFresh();
      const current = items.find((r) => r.id === id);
      if (!current) return null;
      const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
      await adapter.write('records', items.map((r) => (r.id === id ? next : r)));
      return next;
    });
  }
  const current = await getRecord(id);
  if (!current) return null;
  const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
  const payload = await payloadInstanz();
  const doc = (await payload.update({
    collection: 'vorgaenge',
    id: Number(id),
    data: vorgangZuPayload(next),
    overrideAccess: true,
    depth: 0,
  })) as Vorgaenge;
  return vorgangZuSeite(doc);
}

/**
 * Vermerkt am Vorgang die zugeordneten Kundendateien (Beziehung fürs Backend)
 * und die Upload-Angaben mit Kennung, dazu den Stand des Nachweises, wie er sich daraus ergibt (E-07).
 */
export async function vorgangDateienSetzen(
  id: string,
  dateiIds: number[],
  uploads: Vorgang['uploads'],
  nachweis?: Vorgang['nachweis'],
): Promise<Vorgang | null> {
  if (useJson) return updateRecord(id, { uploads, ...(nachweis ? { nachweis } : {}) });
  if (!/^\d{1,15}$/.test(id)) return null;
  const payload = await payloadInstanz();
  const doc = (await payload.update({
    collection: 'vorgaenge',
    id: Number(id),
    data: { dateien: dateiIds, uploads: uploads as unknown as Record<string, unknown>[], ...(nachweis ? { nachweis } : {}) },
    overrideAccess: true,
    depth: 0,
  })) as Vorgaenge;
  return vorgangZuSeite(doc);
}

/**
 * Ändert einen Vorgang gezielt und ohne verlorene Änderungen.
 *
 * `aendern` erhält den frisch gelesenen Vorgang und liefert nur die Gruppen,
 * die sich ändern (z. B. `{ timeline: [...v.timeline, eintrag] }`), oder
 * `null` für „nichts zu tun“. Mit Datenbank liegt alles in einer Transaktion:
 * Die Zeile bleibt bis zum Ende gesperrt (`FOR UPDATE`), parallele Aufrufe
 * warten und sehen danach den neuen Stand. Geschrieben werden nur die
 * geänderten Gruppen — Dateien, Mailprotokoll und alles andere bleiben, wie
 * sie sind.
 *
 * Liefert den Vorgang nach der Änderung, unverändert bei `null` aus
 * `aendern`, und `null`, wenn es den Vorgang nicht gibt.
 */
export async function vorgangAendern(
  id: string,
  aendern: (vorgang: Vorgang) => VorgangsAenderung | null,
): Promise<Vorgang | null> {
  if (useJson) {
    // Dateimodus: ohne Datenbank keine Zeilensperre, dafür nacheinander (`jsonNacheinander`) — nur für Notfälle und Werkzeuge.
    return jsonNacheinander(async () => {
      const items = await readRecordsFresh();
      const current = items.find((r) => r.id === id);
      if (!current) return null;
      const aenderung = aendern(current);
      if (!aenderung) return current;
      const next: Vorgang = { ...current, ...aenderung, updatedAt: new Date().toISOString() };
      await adapter.write('records', items.map((r) => (r.id === id ? next : r)));
      return next;
    });
  }
  if (!/^\d{1,15}$/.test(id)) return null;
  const payload = await payloadInstanz();
  return inTransaktion(payload, async (t) => {
    const vorgang = await vorgangSperren(payload, t, { vorgangId: id });
    if (!vorgang) return null;
    const aenderung = aendern(vorgang);
    return aenderung ? aenderungSchreiben(payload, t, vorgang, aenderung) : vorgang;
  });
}

/**
 * Unterlagen nachreichen (E-07): In einer Transaktion prüft `aendern` den gesperrten Vorgang, dann werden die
 * hochgeladenen Kundendateien zugeordnet und Vorgang und Dateiliste ergänzt. Alles oder nichts: Passt eine Datei nicht
 * (falscher oder verbrauchter Schlüssel), bleibt der Vorgang, wie er war.
 *
 * `null` ohne Vorgang oder bei `null` aus `aendern`. Der Dateimodus kennt keine Kundendateien; dort lehnt die Aktion
 * vorher ab (`storageStatus`).
 */
export async function vorgangDateienNachreichen(
  id: string,
  dateien: Array<{ id: string; uploadToken: string }>,
  aendern: (vorgang: Vorgang) => VorgangsAenderung | null,
): Promise<Vorgang | null> {
  if (useJson || !/^\d{1,15}$/.test(id)) return null;
  const payload = await payloadInstanz();
  const { verknuepfeKundendateien } = await import('@/lib/server/kundendateien');
  return inTransaktion(payload, async (t) => {
    const vorgang = await vorgangSperren(payload, t, { vorgangId: id });
    const aenderung = vorgang ? aendern(vorgang) : null;
    if (!aenderung) return null;
    const neu = await verknuepfeKundendateien({ vorgangId: id, uploads: dateien, payload, req: t.req() });
    if (neu.length < dateien.length) throw new DateienNichtZugeordnetFehler();
    const ort = { collection: 'vorgaenge', id: Number(id), overrideAccess: true, depth: 0 } as const;
    // Die bisherige Liste aus der Datenbank: In `uploads` können Dateien stehen, deren Frist schon abgelaufen ist.
    const bisher = ((await payload.findByID({ ...ort, req: t.req() })) as Vorgaenge).dateien ?? [];
    const doc = (await payload.update({
      ...ort,
      data: {
        ...vorgangAenderungZuPayload(aenderung),
        dateien: [...bisher.map((datei) => (typeof datei === 'object' ? datei.id : datei)), ...neu],
      },
      req: t.req(),
    })) as Vorgaenge;
    return vorgangZuSeite(doc);
  });
}

/* ---------- Termin verschieben ------------------------------------------- */

export interface TerminVerschiebung {
  vorgangId: string;
  /** Neuer Termin (Datum, Uhrzeit, Dauer, Ort). */
  neu: AppointmentInfo;
  /**
   * Prüft unter der Sperre des neuen Tages: `termineDesTages` sind die frisch
   * gelesenen, nicht stornierten Vorgänge dieses Tages (der eigene kann darunter
   * sein — die Prüfung nimmt ihn selbst aus).
   */
  istFrei: (termineDesTages: Vorgang[], vorgang: Vorgang) => boolean;
  /** Weitere Änderungen am gesperrten Vorgang (Status, Verlauf, Notiz). */
  aendern: (vorgang: Vorgang) => Omit<VorgangsAenderung, 'appointment'>;
}

/**
 * Verschiebt einen Termin unter derselben Tagessperre wie `vorgangAnlegen`:
 * erst der neue Tag (Advisory-Lock), dann die Zeile des Vorgangs. Wer
 * gleichzeitig denselben Tag bucht, wartet und sieht danach den neuen Termin.
 * Liefert den geänderten Vorgang, `null` ohne Vorgang; wirft
 * `TerminVergebenFehler`, wenn das Zeitfenster nicht frei ist.
 */
export async function terminVerschieben(verschiebung: TerminVerschiebung): Promise<Vorgang | null> {
  const { vorgangId, neu, istFrei, aendern } = verschiebung;
  if (useJson) {
    return jsonNacheinander(async () => {
      const items = await readRecordsFresh();
      const current = items.find((r) => r.id === vorgangId);
      if (!current) return null;
      if (!istFrei(items.filter((r) => hatTerminImZeitraum(r, neu.date, neu.date)), current)) {
        throw new TerminVergebenFehler(neu.date);
      }
      const next: Vorgang = { ...current, ...aendern(current), appointment: neu, updatedAt: new Date().toISOString() };
      await adapter.write('records', items.map((r) => (r.id === vorgangId ? next : r)));
      return next;
    });
  }
  if (!/^\d{1,15}$/.test(vorgangId)) return null;
  const payload = await payloadInstanz();
  return inTransaktion(payload, async (t) => {
    await t.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${`sm24:termin:${neu.date}`}))`);
    const vorgang = await vorgangSperren(payload, t, { vorgangId });
    if (!vorgang) return null;
    const tag = await vorgaengeFinden(payload, terminImZeitraum(neu.date, neu.date), t.req());
    if (!istFrei(tag, vorgang)) throw new TerminVergebenFehler(neu.date);
    return aenderungSchreiben(payload, t, vorgang, { ...aendern(vorgang), appointment: neu });
  });
}

/* ---------- Zahlungsereignisse ------------------------------------------ */

/** Woran ein Zahlungsereignis seinen Vorgang erkennt — in dieser Reihenfolge. */
export interface ZahlungsVerweis {
  vorgangId?: string;
  checkoutSitzung?: string;
  anbieterRef?: string;
}

export interface Zahlungsereignis<E extends string = string> {
  /** Kennung beim Anbieter (Stripe: `evt_…`) — jedes Ereignis zählt nur einmal. */
  ereignisId: string;
  /** Art des Ereignisses, z. B. `checkout.session.completed`. */
  typ: string;
  anbieter?: string;
  finde: ZahlungsVerweis;
  /**
   * Leitet aus dem frisch gelesenen, gesperrten Vorgang die Änderung ab.
   * `ergebnis` landet in der Ereigniszeile. `null`: Ereignis ohne Wirkung.
   */
  anwenden: (vorgang: Vorgang) => { aenderung: VorgangsAenderung | null; ergebnis: E } | null;
}

export type ZahlungsVerbuchung<E extends string = string> =
  /** Ereignis war schon verbucht (oder wird es gerade) — nichts geändert. */
  | { ergebnis: 'doppelt' }
  /** Kein passender Vorgang; das Ereignis ist trotzdem vermerkt. */
  | { ergebnis: 'kein-vorgang' }
  /** `anwenden` lieferte `null`. */
  | { ergebnis: 'ignoriert'; vorgang: Vorgang }
  | { ergebnis: E; vorgang: Vorgang };

/**
 * Verbucht ein Zahlungsereignis genau einmal.
 *
 * Alles in einer Transaktion: Ereignis eintragen (`ON CONFLICT DO NOTHING` —
 * eine Wiederholung derselben Kennung wartet auf die erste und ist dann
 * „doppelt“), Vorgang sperren und frisch lesen, Änderung anwenden und
 * schreiben, Ergebnis und Vorgang in der Ereigniszeile vermerken. Scheitert
 * ein Schritt, wird alles zurückgerollt und der Fehler geworfen — der
 * Anbieter stellt das Ereignis dann erneut zu.
 */
export async function zahlungsereignisVerbuchen<E extends string>(
  ereignis: Zahlungsereignis<E>,
): Promise<ZahlungsVerbuchung<E>> {
  if (useJson) {
    throw new Error('Zahlungsereignisse werden nur mit Datenbank verbucht.');
  }
  const payload = await payloadInstanz();
  return inTransaktion(payload, async (t): Promise<ZahlungsVerbuchung<E>> => {
    const { rows } = await t.execute(sql`
      INSERT INTO webhook_ereignisse (ereignis_id, anbieter, typ)
      VALUES (${ereignis.ereignisId}, ${ereignis.anbieter ?? 'stripe'}, ${ereignis.typ})
      ON CONFLICT (ereignis_id) DO NOTHING
      RETURNING id
    `);
    if (rows.length === 0) return { ergebnis: 'doppelt' };
    const zeile = Number(rows[0].id);

    const vermerken = (ergebnis: string, vorgangId: string | null) =>
      t.execute(sql`
        UPDATE webhook_ereignisse
        SET ergebnis = ${ergebnis}, vorgang_id = ${vorgangId === null ? null : Number(vorgangId)}, updated_at = now()
        WHERE id = ${zeile}
      `);

    const vorgang = await vorgangSperren(payload, t, ereignis.finde);
    if (!vorgang) {
      await vermerken('kein-vorgang', null);
      return { ergebnis: 'kein-vorgang' };
    }

    const wirkung = ereignis.anwenden(vorgang);
    if (!wirkung) {
      await vermerken('ignoriert', vorgang.id);
      return { ergebnis: 'ignoriert', vorgang };
    }
    const neu = wirkung.aenderung ? await aenderungSchreiben(payload, t, vorgang, wirkung.aenderung) : vorgang;
    await vermerken(wirkung.ergebnis, vorgang.id);
    return { ergebnis: wirkung.ergebnis, vorgang: neu };
  });
}

/**
 * Vorgang zu einer Checkout-Sitzung oder Zahlungskennung — ohne Sperre, etwa
 * für die Rückkehr von der Zahlungsseite.
 */
export async function findeVorgangFuerZahlung(
  verweis: Pick<ZahlungsVerweis, 'checkoutSitzung' | 'anbieterRef'>,
): Promise<Vorgang | null> {
  const { checkoutSitzung, anbieterRef } = verweis;
  if (!checkoutSitzung && !anbieterRef) return null;
  if (useJson) {
    const items = await readRecordsFresh();
    return (
      items.find((r) =>
        checkoutSitzung
          ? r.payment?.checkoutSessionId === checkoutSitzung
          : r.payment?.providerRef === anbieterRef,
      ) ?? null
    );
  }
  const where: Where = checkoutSitzung
    ? { 'zahlung.checkoutSitzung': { equals: checkoutSitzung } }
    : { 'zahlung.anbieterRef': { equals: anbieterRef } };
  const [treffer] = await vorgaengeFinden(await payloadInstanz(), where);
  return treffer ?? null;
}

/* ---------- Vorgänge: interne Helfer ------------------------------------- */

/**
 * Sperrt den Vorgang bis zum Ende der Transaktion und liest ihn danach frisch
 * (nach der Sperre — so ist eine eben bestätigte Änderung schon sichtbar).
 */
async function vorgangSperren(
  payload: Payload,
  t: Transaktion,
  verweis: ZahlungsVerweis,
): Promise<Vorgang | null> {
  let abfrage: Abfrage | null = null;
  if (verweis.vorgangId) {
    if (!/^\d{1,15}$/.test(verweis.vorgangId)) return null;
    abfrage = sql`SELECT id FROM vorgaenge WHERE id = ${Number(verweis.vorgangId)} FOR UPDATE`;
  } else if (verweis.checkoutSitzung) {
    abfrage = sql`SELECT id FROM vorgaenge WHERE zahlung_checkout_sitzung = ${verweis.checkoutSitzung} ORDER BY id LIMIT 1 FOR UPDATE`;
  } else if (verweis.anbieterRef) {
    abfrage = sql`SELECT id FROM vorgaenge WHERE zahlung_anbieter_ref = ${verweis.anbieterRef} ORDER BY id LIMIT 1 FOR UPDATE`;
  }
  if (!abfrage) return null;
  const { rows } = await t.execute(abfrage);
  if (rows.length === 0) return null;
  const doc = (await payload.findByID({
    collection: 'vorgaenge',
    id: Number(rows[0].id),
    depth: 0,
    overrideAccess: true,
    req: t.req(),
  })) as Vorgaenge;
  return vorgangZuSeite(doc);
}

/** Schreibt nur die geänderten Gruppen des gesperrten Vorgangs. */
async function aenderungSchreiben(
  payload: Payload,
  t: Transaktion,
  vorgang: Vorgang,
  aenderung: VorgangsAenderung,
): Promise<Vorgang> {
  const data = vorgangAenderungZuPayload(aenderung);
  if (Object.keys(data).length === 0) return vorgang;
  const doc = (await payload.update({
    collection: 'vorgaenge',
    id: Number(vorgang.id),
    data,
    overrideAccess: true,
    depth: 0,
    req: t.req(),
  })) as Vorgaenge;
  return vorgangZuSeite(doc);
}

/**
 * Vorgänge werden nicht aus dem Zwischenspeicher gelesen: Terminbelegung und
 * Bestellstatus müssen immer aktuell sein.
 */
async function readRecordsFresh(): Promise<Collections['records']> {
  return adapter.read('records');
}

function terminImZeitraum(von: string, bis: string): Where {
  // ISO-Daten gleicher Länge sortieren als Text richtig.
  return {
    and: [
      { 'termin.datum': { greater_than_equal: von } },
      { 'termin.datum': { less_than_equal: bis } },
      { status: { not_equals: 'storniert' } },
    ],
  };
}

/** Dateimodus: offene, unbezahlte Termine einer E-Mail-Adresse (wie die Abfrage in `vorgangAnlegen`). */
function offeneTermine(items: Vorgang[], { email, abDatum, nurUnbearbeitete }: KundenSperre): number {
  const adresse = email.trim().toLowerCase();
  return items.filter(
    (r) =>
      r.kind === 'termin'
      && r.contact.email.trim().toLowerCase() === adresse
      && r.status !== 'storniert'
      && r.status !== 'abgeschlossen'
      && (!nurUnbearbeitete || r.status === 'neu')
      && (r.payment?.status === 'offen' || r.payment?.status === 'fehlgeschlagen')
      && (r.appointment?.date
        ? r.appointment.date >= abDatum
        : Date.parse(r.createdAt) > Date.now() - OHNE_ZEITFENSTER_STUNDEN * 60 * 60 * 1000),
  ).length;
}

function hatTerminImZeitraum(record: Vorgang, von: string, bis: string): boolean {
  const datum = record.appointment?.date;
  return Boolean(datum && datum >= von && datum <= bis && record.status !== 'storniert');
}

async function vorgaengeFinden(
  payload: Payload,
  where: Where,
  req?: Partial<PayloadRequest>,
): Promise<Vorgang[]> {
  const result = await payload.find({
    collection: 'vorgaenge',
    where,
    sort: '-createdAt',
    depth: 0,
    pagination: false,
    overrideAccess: true,
    req,
  });
  return (result.docs as Vorgaenge[]).map(vorgangZuSeite);
}

/**
 * Dateimodus: Schreibende Zugriffe auf die Vorgänge laufen nacheinander (B28-AUTO-01B). Lesen, Prüfen und
 * Schreiben einer Änderung bilden so einen Zug, den keine zweite Änderung desselben Serverprozesses unterbricht —
 * wie die Sperren der Datenbank, nur innerhalb eines Prozesses. Mehrere Prozesse auf denselben Dateien sind im
 * Dateimodus nicht vorgesehen (nur Notfälle und Werkzeuge; auf Vercel ist er ohnehin schreibgeschützt).
 * Ein Fehler beendet nur den eigenen Zug, nie die Warteschlange.
 */
let jsonWarteschlange: Promise<unknown> = Promise.resolve();

function jsonNacheinander<T>(arbeit: () => Promise<T>): Promise<T> {
  const zug = jsonWarteschlange.then(arbeit);
  jsonWarteschlange = zug.catch(() => undefined);
  return zug;
}

/**
 * Dateimodus: ohne Datenbank gibt es keine Transaktion — nur für Notfälle und Werkzeuge. Läuft in
 * `jsonNacheinander`: Prüfungen, neuer Vorgang und Verweis am Ausgangsvorgang gehen in einem Schreibvorgang.
 */
async function vorgangAnlegenOhneDatenbank(anlage: VorgangsAnlage): Promise<Vorgang> {
  const items = await readRecordsFresh();
  const ausgang = anlage.ausgang ? (items.find((r) => r.id === anlage.ausgang!.vorgangId) ?? null) : null;
  if (anlage.ausgang) {
    await anlage.ausgang.pruefen(ausgang, async (nummer) => {
      const gesucht = nummer.trim().toUpperCase();
      return items.find((r) => r.reference.toUpperCase() === gesucht) ?? null;
    });
  }
  const kunde = anlage.termin?.kunde ?? (anlage.art === 'termin' ? anlage.kunde : undefined);
  if (kunde && offeneTermine(items, kunde) >= kunde.hoechstensOffen) {
    throw new ZuVieleOffeneTermineFehler();
  }
  if (anlage.termin) {
    const { datum, istFrei } = anlage.termin;
    if (!istFrei(items.filter((r) => hatTerminImZeitraum(r, datum, datum)))) {
      throw new TerminVergebenFehler(datum);
    }
  }
  const sequence = nextSequenceFromExisting(
    items.map((r) => r.reference),
    anlage.art,
    anlage.jahr,
  );
  const nummer = buildReference(anlage.art, anlage.jahr, sequence);
  const record: Vorgang = {
    ...anlage.aufbauen(nummer),
    id: buildRecordId(nummer),
    reference: nummer,
    kind: anlage.art,
  };
  const verknuepfung = anlage.ausgang && ausgang ? anlage.ausgang.verknuepfen(ausgang, record) : null;
  const jetzt = new Date().toISOString();
  const uebrige = verknuepfung && ausgang
    ? items.map((r) => (r.id === ausgang.id ? { ...r, ...verknuepfung, updatedAt: jetzt } : r))
    : items;
  await adapter.write('records', [record, ...uebrige]);
  return record;
}

type Abfrage = ReturnType<typeof sql>;

interface Transaktion {
  execute: (abfrage: Abfrage) => Promise<{ rows: Record<string, unknown>[] }>;
  /** `req` für Aufrufe der Local API innerhalb dieser Transaktion. */
  req: () => Partial<PayloadRequest>;
}

interface Sitzungsregister {
  sessions?: Record<string, { db: { execute: Transaktion['execute'] } } | undefined>;
}

/** Commit bei Erfolg, sonst Rollback. */
async function inTransaktion<T>(payload: Payload, arbeit: (t: Transaktion) => Promise<T>): Promise<T> {
  const tid = await payload.db.beginTransaction();
  if (tid === null || tid === undefined) {
    throw new Error('Die Datenbank bietet keine Transaktionen an — Vorgänge werden so nicht angelegt.');
  }

  // Scheitert ein Aufruf der Local API, rollt Payload die Transaktion selbst
  // zurück. Jede weitere Abfrage liefe dann still außerhalb — daher vor jedem
  // Schritt prüfen, ob sie noch offen ist.
  const sitzung = () => {
    const offen = (payload.db as unknown as Sitzungsregister).sessions?.[String(tid)];
    if (!offen) throw new Error('Die Datenbanktransaktion ist bereits beendet.');
    return offen.db;
  };

  try {
    const ergebnis = await arbeit({
      execute: (abfrage) => sitzung().execute(abfrage),
      req: () => {
        sitzung();
        return { transactionID: tid };
      },
    });
    sitzung();
    await payload.db.commitTransaction(tid);
    return ergebnis;
  } catch (error) {
    await payload.db.rollbackTransaction(tid).catch(() => undefined);
    throw error;
  }
}

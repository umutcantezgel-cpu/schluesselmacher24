// Relativ, weil auch die Sammlung „Artikel“ (Payload-Werkzeug) diese Datei lädt.
import { VERFUEGBARKEITEN, verfuegbarkeitVon } from './data/shop';
import { formatCents } from './format';
import type { ArtikelMerkmal, ArtikelVariante, StandardArticle, Verfuegbarkeit, Zusatzschluessel } from './types';

/* ==========================================================================
   Varianten von Standardartikeln (Paket B28-SHOP-01): reine Funktionen für
   Backend-Prüfung, Artikelseite, Warenkorb und Kasse. Laufen im Browser wie
   auf dem Server. Preis, Verfügbarkeit und Höchstmenge einer Variante kommen
   nur aus ihren Daten; ohne Varianten gilt alles wie bisher am Artikel.
   ========================================================================== */

/** Höchstens drei Merkmale je Artikel, etwa Ausführung, Oberfläche und Dornmaß. */
export const MERKMALE_MAX = 3;

/** Höchstzahl der Variantenzeilen je Artikel (Backend und Prüfung). */
export const VARIANTEN_MAX = 200;

/** Obergrenze der Zusatzschlüssel je Stück, die ein Artikel erlauben darf (A-129); auch die Grenze der Kasse. */
export const ZUSATZSCHLUESSEL_GRENZE = 50;

type VariantenDaten = Pick<StandardArticle, 'merkmale' | 'varianten'>;

/** Hat der Artikel Varianten? Nur mit mindestens einem Merkmal und einer Variante. */
export function hatVarianten(artikel: Partial<VariantenDaten>): boolean {
  return (artikel.merkmale?.length ?? 0) > 0 && (artikel.varianten?.length ?? 0) > 0;
}

/** Variante zu einer Kennung; ohne Treffer `undefined`. */
export function varianteNachId(artikel: Partial<VariantenDaten>, id: string | undefined): ArtikelVariante | undefined {
  if (!id) return undefined;
  return artikel.varianten?.find((v) => v.id === id);
}

/** Verfügbarkeit einer Variante; ohne Angabe lieferbar. */
export function varianteVerfuegbarkeit(variante: Pick<ArtikelVariante, 'availability'>): Verfuegbarkeit {
  return verfuegbarkeitVon(variante);
}

/** Preisdaten einer Variante für Staffel, Warenkorb und Kasse: eigener Preis, eigene Staffeln, Höchstmenge. */
export function variantePreisdaten(
  artikel: Pick<StandardArticle, 'maxQty'>,
  variante: Pick<ArtikelVariante, 'priceCents' | 'bulkPrices' | 'maxQty'>,
): Pick<StandardArticle, 'priceCents' | 'bulkPrices' | 'maxQty'> {
  return {
    priceCents: variante.priceCents,
    ...(variante.bulkPrices?.length ? { bulkPrices: variante.bulkPrices } : {}),
    maxQty: variante.maxQty ?? artikel.maxQty,
  };
}

/** Werte der Variante ohne leere Angaben, etwa „DIN links, 65 mm“. */
export function varianteKurztext(variante: Pick<ArtikelVariante, 'werte'>): string {
  return variante.werte.map((wert) => wert.trim()).filter(Boolean).join(', ');
}

/** Werte mit dem Namen ihres Merkmals, etwa „Ausführung: DIN links · Dornmaß: 65 mm“. */
export function varianteMerkmalText(merkmale: ArtikelMerkmal[] | undefined, variante: Pick<ArtikelVariante, 'werte'>): string {
  return variante.werte
    .map((wert, index) => {
      const name = merkmale?.[index]?.name?.trim();
      const text = wert.trim();
      if (!text) return '';
      return name ? `${name}: ${text}` : text;
    })
    .filter(Boolean)
    .join(' · ');
}

/** Bezeichnung für Warenkorb, Bestellung, Mail und PDF: „Name (DIN links, 65 mm)“. */
export function varianteBezeichnung(name: string, variante: Pick<ArtikelVariante, 'werte'>): string {
  const kurz = varianteKurztext(variante);
  return kurz ? `${name} (${kurz})` : name;
}

/** Angaben für die festgeschriebene Position: Merkmale und, wenn gepflegt, die Artikelnummer. */
export function varianteDetails(merkmale: ArtikelMerkmal[] | undefined, variante: Pick<ArtikelVariante, 'werte' | 'artikelnummer'>): string {
  const nummer = variante.artikelnummer?.trim();
  return [varianteMerkmalText(merkmale, variante), nummer ? `Artikelnummer ${nummer}` : '']
    .filter(Boolean)
    .join(' · ');
}

/** Erste Wahl auf der Artikelseite: die erste lieferbare Variante, sonst die erste überhaupt. */
export function startVariante(varianten: ArtikelVariante[] | undefined): ArtikelVariante | undefined {
  return varianten?.find((v) => varianteVerfuegbarkeit(v) === 'lieferbar') ?? varianten?.[0];
}

/**
 * Werte eines Merkmals, die in mindestens einer Variante vorkommen: in der gepflegten Reihenfolge des Merkmals,
 * Werte ohne Eintrag dort am Ende. Werte ohne Variante erscheinen nicht (keine Wahl ohne Angebot).
 */
export function angeboteneWerte(merkmale: ArtikelMerkmal[] | undefined, varianten: ArtikelVariante[] | undefined, index: number): string[] {
  const vorhanden = new Set((varianten ?? []).map((v) => v.werte[index]).filter((wert): wert is string => Boolean(wert?.trim())));
  const reihenfolge = (merkmale?.[index]?.werte ?? []).filter((wert) => vorhanden.has(wert));
  const rest = [...vorhanden].filter((wert) => !reihenfolge.includes(wert));
  return [...reihenfolge, ...rest];
}

/** Gibt es eine Variante mit diesem Wert und den übrigen Werten der aktuellen Wahl? */
export function kombinationVorhanden(
  varianten: ArtikelVariante[] | undefined,
  aktuell: Pick<ArtikelVariante, 'werte'> | undefined,
  index: number,
  wert: string,
): boolean {
  return (varianten ?? []).some(
    (v) => v.werte[index] === wert && (aktuell?.werte ?? []).every((w, i) => i === index || v.werte[i] === w),
  );
}

/**
 * Variante nach der Wahl eines Werts. Gibt es die Kombination mit den übrigen Werten der aktuellen Wahl, ist es
 * diese. Sonst die Variante mit diesem Wert, die der aktuellen Wahl am nächsten kommt: Übereinstimmungen in
 * früheren Merkmalen zählen mehr, bei Gleichstand zuerst eine lieferbare, dann die weiter oben gepflegte. So ist
 * jede Wahl eine angebotene Kombination.
 */
export function varianteNachWahl(
  varianten: ArtikelVariante[] | undefined,
  aktuell: Pick<ArtikelVariante, 'werte'> | undefined,
  index: number,
  wert: string,
): ArtikelVariante | undefined {
  const kandidaten = (varianten ?? []).filter((v) => v.werte[index] === wert);
  let beste: { variante: ArtikelVariante; punkte: number } | undefined;
  for (const variante of kandidaten) {
    const laenge = Math.max(variante.werte.length, aktuell?.werte.length ?? 0);
    let punkte = 0;
    for (let i = 0; i < laenge; i += 1) {
      if (i !== index && variante.werte[i] === aktuell?.werte[i]) punkte += 2 ** (laenge - i) * 2;
    }
    if (varianteVerfuegbarkeit(variante) === 'lieferbar') punkte += 1;
    if (!beste || punkte > beste.punkte) beste = { variante, punkte };
  }
  return beste?.variante;
}

/**
 * Verfügbarkeit eines Artikels als Ganzes. Ist der Artikel selbst nicht lieferbar, gilt das. Mit Varianten:
 * lieferbar, sobald eine Variante lieferbar ist; sonst auf Anfrage, wenn eine auf Anfrage ist; sonst nicht
 * lieferbar. Ohne Varianten die Angabe des Artikels.
 */
export function artikelVerfuegbarkeit(artikel: Pick<StandardArticle, 'availability'> & Partial<VariantenDaten>): Verfuegbarkeit {
  const eigene = verfuegbarkeitVon(artikel);
  if (eigene !== 'lieferbar' || !hatVarianten(artikel)) return eigene;
  const stufen = (artikel.varianten ?? []).map(varianteVerfuegbarkeit);
  if (stufen.includes('lieferbar')) return 'lieferbar';
  return stufen.includes('auf-anfrage') ? 'auf-anfrage' : 'nicht-lieferbar';
}

/** Bestellbare Varianten (lieferbar), in der gepflegten Reihenfolge. */
export function lieferbareVarianten(artikel: Partial<VariantenDaten>): ArtikelVariante[] {
  return (artikel.varianten ?? []).filter((v) => varianteVerfuegbarkeit(v) === 'lieferbar');
}

/* ---------- Prüfung im Backend ------------------------------------------- */

/** Eine Zeile der Merkmale, wie das Backend sie speichert. */
export interface MerkmalEingabe {
  name?: string | null;
  werte?: Array<string | null> | null;
}

/** Eine Variantenzeile, wie das Backend sie speichert. */
export interface VarianteEingabe {
  wert1?: string | null;
  wert2?: string | null;
  wert3?: string | null;
  preis?: number | null;
  verfuegbarkeit?: string | null;
}

export interface VariantenProblem {
  /** Pfad des Felds im Backend, etwa `varianten.1.wert2`. */
  pfad: string;
  meldung: string;
}

const WERT_FELDER = ['wert1', 'wert2', 'wert3'] as const;

const sauber = (wert: unknown): string => (typeof wert === 'string' ? wert.trim() : '');

/**
 * Prüfregeln der Varianten im Backend, verständlich formuliert. Ohne Variantenzeilen gibt es nichts zu prüfen
 * (der Artikel verhält sich wie bisher). `preisPflicht`: beim Veröffentlichen brauchen lieferbare Varianten einen
 * Preis über 0 €; Entwürfe dürfen ihn noch offen lassen.
 */
export function variantenProbleme(
  merkmaleEingabe: Array<MerkmalEingabe | null> | null | undefined,
  zeilenEingabe: Array<VarianteEingabe | null> | null | undefined,
  { preisPflicht }: { preisPflicht: boolean },
): VariantenProblem[] {
  const probleme: VariantenProblem[] = [];
  const merkmale = (merkmaleEingabe ?? []).map((m) => ({
    name: sauber(m?.name),
    werte: (m?.werte ?? []).map(sauber).filter(Boolean),
  }));
  const zeilen = (zeilenEingabe ?? []).map((z) => z ?? {});

  if (merkmale.length > MERKMALE_MAX) {
    probleme.push({ pfad: 'variantenMerkmale', meldung: `Höchstens ${MERKMALE_MAX} Merkmale je Artikel.` });
  }
  const namen = new Set<string>();
  merkmale.forEach((merkmal, index) => {
    if (!merkmal.name) {
      probleme.push({ pfad: `variantenMerkmale.${index}.name`, meldung: 'Bitte den Namen des Merkmals eintragen, etwa „Ausführung“.' });
    } else if (namen.has(merkmal.name.toLowerCase())) {
      probleme.push({ pfad: `variantenMerkmale.${index}.name`, meldung: `Das Merkmal „${merkmal.name}“ steht schon weiter oben.` });
    }
    namen.add(merkmal.name.toLowerCase());
    if (merkmal.werte.length === 0) {
      probleme.push({ pfad: `variantenMerkmale.${index}.werte`, meldung: 'Bitte mindestens einen Wert eintragen, etwa „DIN links“, und mit der Eingabetaste bestätigen.' });
    }
    const doppelt = merkmal.werte.find((wert, i) => merkmal.werte.indexOf(wert) !== i);
    if (doppelt) {
      probleme.push({ pfad: `variantenMerkmale.${index}.werte`, meldung: `Der Wert „${doppelt}“ steht doppelt.` });
    }
  });

  if (zeilen.length === 0) return probleme;
  if (zeilen.length > VARIANTEN_MAX) {
    probleme.push({ pfad: 'varianten', meldung: `Höchstens ${VARIANTEN_MAX} Varianten je Artikel.` });
  }
  if (merkmale.length === 0) {
    probleme.push({ pfad: 'varianten', meldung: 'Bitte zuerst oben unter „Merkmale“ mindestens ein Merkmal mit seinen Werten anlegen.' });
    return probleme;
  }

  const kombinationen = new Map<string, number>();
  zeilen.forEach((zeile, index) => {
    const nummer = index + 1;
    const werte: string[] = [];
    WERT_FELDER.forEach((feld, stelle) => {
      const wert = sauber(zeile[feld]);
      const merkmal = merkmale[stelle];
      const pfad = `varianten.${index}.${feld}`;
      if (!merkmal) {
        if (wert) probleme.push({ pfad, meldung: `Zeile ${nummer}: Zu diesem Feld gibt es kein Merkmal. Bitte leeren oder oben ein Merkmal ergänzen.` });
        return;
      }
      const name = merkmal.name || `Merkmal ${stelle + 1}`;
      if (!wert) {
        probleme.push({ pfad, meldung: `Zeile ${nummer}: Bitte einen Wert für „${name}“ eintragen.` });
      } else if (!merkmal.werte.includes(wert)) {
        const moeglich = merkmal.werte.length ? ` Möglich: ${merkmal.werte.join(', ')}.` : '';
        probleme.push({ pfad, meldung: `Zeile ${nummer}: „${wert}“ gehört nicht zu „${name}“.${moeglich}` });
      }
      werte.push(wert);
    });
    const schluessel = werte.join('\u0000');
    const frueher = kombinationen.get(schluessel);
    if (frueher !== undefined && werte.every(Boolean)) {
      probleme.push({
        pfad: `varianten.${index}.wert1`,
        meldung: `Zeile ${nummer}: Die Kombination „${werte.join(', ')}“ gibt es schon in Zeile ${frueher}.`,
      });
    } else if (frueher === undefined) {
      kombinationen.set(schluessel, nummer);
    }

    const verfuegbarkeit = sauber(zeile.verfuegbarkeit) || 'lieferbar';
    if (!(VERFUEGBARKEITEN as readonly string[]).includes(verfuegbarkeit)) {
      probleme.push({ pfad: `varianten.${index}.verfuegbarkeit`, meldung: `Zeile ${nummer}: Bitte die Verfügbarkeit wählen.` });
    }
    const preis = zeile.preis;
    if (preisPflicht && verfuegbarkeit === 'lieferbar' && !(typeof preis === 'number' && preis > 0)) {
      probleme.push({
        pfad: `varianten.${index}.preis`,
        meldung: `Zeile ${nummer}: Lieferbare Varianten brauchen einen Preis über 0 €. Ohne Preis bitte „Auf Anfrage“ wählen.`,
      });
    }
  });
  return probleme;
}

/* ---------- Warenkorb und Kasse ------------------------------------------ */

type Preisdaten = Pick<StandardArticle, 'priceCents' | 'bulkPrices' | 'maxQty'>;
type KassenArtikel = Pick<StandardArticle, 'name' | 'priceCents' | 'bulkPrices' | 'maxQty'> &
  Partial<VariantenDaten> &
  Partial<Pick<StandardArticle, 'zusatzschluessel'>>;

/**
 * Aufpreis je Stück für `anzahl` Zusatzschlüssel (A-129). `null`, wenn die Anzahl nicht zum Artikel passt: keine
 * ganze Zahl, negativ, über der Höchstzahl oder Zusatzschlüssel bei einem Artikel ohne diese Wahl.
 */
export function zusatzschluesselAufpreis(
  artikel: Partial<Pick<StandardArticle, 'zusatzschluessel'>>,
  anzahl: number | undefined,
): number | null {
  const n = anzahl ?? 0;
  if (!Number.isInteger(n) || n < 0) return null;
  if (n === 0) return 0;
  const zusatz = artikel.zusatzschluessel;
  if (!zusatz || n > zusatz.max) return null;
  return n * zusatz.priceCents;
}

/** „1 Zusatzschlüssel“, „2 Zusatzschlüssel“: für Bezeichnung, Warenkorb und Ansagen. */
export function zusatzschluesselText(anzahl: number): string {
  return `${anzahl} Zusatzschlüssel`;
}

/** Angabe für die festgeschriebene Position, etwa „Zusatzschlüssel: 2 je Stück à 7,90 € (zusammen 5 Schlüssel je Stück)“. */
export function zusatzschluesselDetails(zusatz: Zusatzschluessel, anzahl: number): string {
  return `Zusatzschlüssel: ${anzahl} je Stück à ${formatCents(zusatz.priceCents)} (zusammen ${zusatz.inklusive + anzahl} Schlüssel je Stück)`;
}

/**
 * Preisdaten einer Warenkorbposition: mit Varianten die der gewählten Variante, ohne Varianten die des Artikels;
 * Zusatzschlüssel (A-129) erhöhen den Stückpreis und jede Staffel um ihren Aufpreis. `null`, wenn Wahl und Artikel
 * nicht zusammenpassen (Variante fehlt, gibt es nicht mehr, der Artikel hat keine Varianten mehr oder die Zahl der
 * Zusatzschlüssel ist nicht erlaubt). Warenkorb und Kasse rechnen damit wie der Server.
 */
export function standardPreisdaten(
  artikel: KassenArtikel,
  variantId: string | undefined,
  zusatzschluessel?: number,
): Preisdaten | null {
  const aufpreis = zusatzschluesselAufpreis(artikel, zusatzschluessel);
  if (aufpreis === null) return null;
  let daten: Preisdaten | null;
  if (!hatVarianten(artikel)) {
    daten = variantId ? null : { priceCents: artikel.priceCents, bulkPrices: artikel.bulkPrices, maxQty: artikel.maxQty };
  } else {
    const variante = varianteNachId(artikel, variantId);
    daten = variante ? variantePreisdaten(artikel, variante) : null;
  }
  if (!daten || aufpreis === 0) return daten;
  return {
    priceCents: daten.priceCents + aufpreis,
    ...(daten.bulkPrices?.length
      ? { bulkPrices: daten.bulkPrices.map((staffel) => ({ ...staffel, priceCents: staffel.priceCents + aufpreis })) }
      : {}),
    maxQty: daten.maxQty,
  };
}

export type StandardPruefung =
  | { ok: true; bezeichnung: string; details: string; preisdaten: Preisdaten; variante?: ArtikelVariante }
  | { ok: false; fehler: string };

/**
 * Serverprüfung einer Position „Standardartikel“ gegen den Artikel (B28-SHOP-01): Hat er Varianten, muss die
 * gewählte Variante vorhanden, lieferbar und mit Preis sein; Bezeichnung, Angaben und Preis kommen dann aus ihr.
 * Ohne Varianten darf keine Variante gewählt sein. Verfügbarkeit des Artikels und Höchstmenge prüft die Kasse.
 */
export function standardPositionPruefen(
  artikel: KassenArtikel,
  variantId: string | undefined,
  zusatzschluessel?: number,
): StandardPruefung {
  const anzahl = zusatzschluessel ?? 0;
  if (zusatzschluesselAufpreis(artikel, anzahl) === null) {
    return {
      ok: false,
      fehler: artikel.zusatzschluessel
        ? `Bei „${artikel.name}“ sind höchstens ${artikel.zusatzschluessel.max} Zusatzschlüssel je Stück möglich. Bitte entfernen Sie die Position und wählen Sie neu.`
        : `Zu „${artikel.name}“ gibt es keine Zusatzschlüssel. Bitte entfernen Sie die Position und legen Sie den Artikel neu in den Warenkorb.`,
    };
  }
  const ergebnis = positionOhneZusatz(artikel, variantId, standardPreisdaten(artikel, variantId, anzahl));
  if (!ergebnis.ok || anzahl === 0 || !artikel.zusatzschluessel) return ergebnis;
  return {
    ...ergebnis,
    bezeichnung: `${ergebnis.bezeichnung} + ${zusatzschluesselText(anzahl)} je Stück`,
    details: [ergebnis.details, zusatzschluesselDetails(artikel.zusatzschluessel, anzahl)].filter(Boolean).join(' · '),
  };
}

function positionOhneZusatz(artikel: KassenArtikel, variantId: string | undefined, preisdaten: Preisdaten | null): StandardPruefung {
  if (!hatVarianten(artikel)) {
    if (!preisdaten) {
      return { ok: false, fehler: `Die gewählte Ausführung von „${artikel.name}“ gibt es nicht mehr. Bitte entfernen Sie die Position und legen Sie den Artikel neu in den Warenkorb.` };
    }
    return { ok: true, bezeichnung: artikel.name, details: '', preisdaten };
  }
  if (!variantId) {
    return { ok: false, fehler: `Bitte wählen Sie bei „${artikel.name}“ eine Ausführung und legen Sie den Artikel neu in den Warenkorb.` };
  }
  const variante = varianteNachId(artikel, variantId);
  if (!variante || !preisdaten) {
    return { ok: false, fehler: `Die gewählte Ausführung von „${artikel.name}“ gibt es nicht mehr. Bitte entfernen Sie die Position und wählen Sie neu.` };
  }
  const bezeichnung = varianteBezeichnung(artikel.name, variante);
  const stand = varianteVerfuegbarkeit(variante);
  if (stand === 'auf-anfrage') {
    return { ok: false, fehler: `„${bezeichnung}“ gibt es nur auf Anfrage. Bitte entfernen Sie die Position und fragen Sie diese Ausführung bei uns an.` };
  }
  if (stand === 'nicht-lieferbar' || variante.priceCents <= 0) {
    return { ok: false, fehler: `„${bezeichnung}“ ist derzeit nicht lieferbar. Bitte entfernen Sie die Position aus dem Warenkorb.` };
  }
  return { ok: true, bezeichnung, details: varianteDetails(artikel.merkmale, variante), preisdaten, variante };
}

/** Varianten ohne Bild, etwa für Kaufbereich und Listen im Browser (die Bilder trägt die Galerie). */
export function variantenOhneBild(varianten: ArtikelVariante[] | undefined): ArtikelVariante[] {
  return (varianten ?? []).map((v) => {
    const kopie: ArtikelVariante = { id: v.id, werte: v.werte, priceCents: v.priceCents };
    if (v.artikelnummer) kopie.artikelnummer = v.artikelnummer;
    if (v.bulkPrices?.length) kopie.bulkPrices = v.bulkPrices;
    if (v.availability) kopie.availability = v.availability;
    if (v.maxQty !== undefined) kopie.maxQty = v.maxQty;
    return kopie;
  });
}

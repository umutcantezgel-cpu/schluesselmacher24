/*
 * Projektanfrage Schließanlage: der Schließplan aus Türen, Schlüsseln und Matrix (M4-A, REQ-43): Zeilen anlegen und
 * entfernen, Türen für Wohnungen vorbelegen, Bauform, Maß und der Wechsel der Marke. Reine Funktionen, nur relative
 * Importe.
 */

import {
  HALBZYLINDER,
  abusMasse,
  bauformErlaubt,
  bauformLabel,
  bauformenFuer,
  istAnderesMass,
  istProfilzylinder,
  systemName,
  type SystemWahl,
} from './schliessanlage-abus';
import {
  DOPPELZYLINDER,
  HAUPTSCHLUESSEL,
  neueTuer,
  type DoorEntry,
  type DoorTypeOption,
  type GroupEntry,
  type ProjectData,
} from './schliessanlage-daten';

/** Türliste, Schlüssel und Matrix: der Teil der Angaben, aus dem der Schließplan entsteht. */
export type PlanDaten = Pick<ProjectData, 'doors' | 'groups' | 'access'>;

export function isFilled(value: string | undefined): boolean {
  return (value ?? '').trim().length > 0;
}

/* ==========================================================================
   Türen, Schlüssel und Matrix
   ========================================================================== */

/** Türen aus der Türliste, die ein Schlüssel öffnet (nur vorhandene, in der Reihenfolge der Liste). */
export function gruppenTueren(d: Pick<ProjectData, 'doors' | 'access'>, groupUid: string): DoorEntry[] {
  const gewaehlt = new Set(d.access[groupUid] ?? []);
  return d.doors.filter((door) => gewaehlt.has(door.uid));
}

/** Bezeichnung einer Tür in Matrix und Zusammenfassung: eigener Name, sonst die Nummer der Zeile. */
export function tuerName(door: DoorEntry, index: number): string {
  return door.label.trim() || `Tür ${index + 1}`;
}

/** Bezeichnung eines Schlüssels: eigener Name, sonst die Nummer der Zeile. */
export function schluesselName(group: GroupEntry, index: number): string {
  return group.name.trim() || `Schlüssel ${index + 1}`;
}

/** Neue Tür am Ende der Liste; der Hauptschlüssel öffnet sie mit (REQ-43h). */
export function mitNeuerTuer(d: PlanDaten, uid: string): Pick<ProjectData, 'doors' | 'access'> {
  const mitHaupt = d.groups.some((group) => group.uid === HAUPTSCHLUESSEL);
  return {
    doors: [...d.doors, neueTuer(uid)],
    access: mitHaupt ? { ...d.access, [HAUPTSCHLUESSEL]: [...(d.access[HAUPTSCHLUESSEL] ?? []), uid] } : d.access,
  };
}

/** Tür entfernen, auch aus der Matrix. */
export function ohneTuer(d: PlanDaten, uid: string): Pick<ProjectData, 'doors' | 'access'> {
  return {
    doors: d.doors.filter((door) => door.uid !== uid),
    access: Object.fromEntries(Object.entries(d.access).map(([gruppe, ids]) => [gruppe, ids.filter((id) => id !== uid)])),
  };
}

/** Schlüssel entfernen, auch aus der Matrix. */
export function ohneSchluessel(d: PlanDaten, uid: string): Pick<ProjectData, 'groups' | 'access'> {
  const access = { ...d.access };
  delete access[uid];
  return { groups: d.groups.filter((group) => group.uid !== uid), access };
}

/** Den entfernten Hauptschlüssel wieder als erste Zeile anlegen, mit allen Türen. */
export function mitHauptschluessel(d: PlanDaten): Pick<ProjectData, 'groups' | 'access'> {
  return {
    groups: [{ uid: HAUPTSCHLUESSEL, name: 'Hauptschlüssel', schluessel: 1 }, ...d.groups],
    access: { ...d.access, [HAUPTSCHLUESSEL]: d.doors.map((door) => door.uid) },
  };
}

/** Steht in Türliste und Schlüsseln noch nichts Eigenes? Nur dann darf eine Vorbelegung sie füllen (REQ-43a). */
export function listenLeer(d: Pick<ProjectData, 'doors' | 'groups'>): boolean {
  return (
    d.doors.every((door) => ![door.label, door.type, door.measureA, door.measureB, door.note].some(isFilled))
    && d.groups.every((group) => group.uid === HAUPTSCHLUESSEL || !isFilled(group.name))
  );
}

/** Beginn der Kennung einer vorbelegten Wohnungstür; sie bleibt, auch wenn der Kunde die Tür umbenennt. */
const WOHNUNGSTUER = 'tuer-wohnung-';

/**
 * Türliste und Schlüssel für ein Mehrfamilienhaus (REQ-43a): Haustür, Keller und je Wohnung eine Tür, dazu der
 * Hauptschlüssel und je Wohnung ein Schlüssel für Haustür, Keller und die eigene Wohnung.
 */
export function tuerenFuerWohnungen(anzahl: number): PlanDaten {
  const gemeinsam = [neueTuer('tuer-haustuer', 'Haustür'), neueTuer('tuer-keller', 'Keller')];
  const nummern = Array.from({ length: anzahl }, (_, i) => i + 1);
  const wohnungen = nummern.map((n) => neueTuer(`${WOHNUNGSTUER}${n}`, `Wohnung ${n}`));
  const doors = [...gemeinsam, ...wohnungen];
  const offen = gemeinsam.map((door) => door.uid);
  return {
    doors,
    groups: [
      { uid: HAUPTSCHLUESSEL, name: 'Hauptschlüssel', schluessel: 1 },
      ...nummern.map((n) => ({ uid: `schluessel-wohnung-${n}`, name: `Wohnung ${n}`, schluessel: 1 })),
    ],
    access: {
      [HAUPTSCHLUESSEL]: doors.map((door) => door.uid),
      ...Object.fromEntries(nummern.map((n) => [`schluessel-wohnung-${n}`, [...offen, `${WOHNUNGSTUER}${n}`]])),
    },
  };
}

/** Wohnungen in der Türliste: vorbelegte, auch umbenannt, und von Hand als „Wohnung …“ ergänzte. */
export function wohnungenInListe(d: Pick<ProjectData, 'doors'>): number {
  return d.doors.filter((door) => door.uid.startsWith(WOHNUNGSTUER) || /^wohnung\s+\S/i.test(door.label.trim())).length;
}

/** Stehen Türen und Schlüssel noch genau so da, wie die Vorbelegung sie eintrug? Nur dann darf eine neue sie ersetzen. */
export function istVorbelegung(d: PlanDaten): boolean {
  const { doors, groups, access } = tuerenFuerWohnungen(wohnungenInListe(d));
  return JSON.stringify([d.doors, d.groups, d.access]) === JSON.stringify([doors, groups, access]);
}

/** Satz unter dem Zähler „Wie viele Wohnungen?“: was in der Türliste steht und was bei einer anderen Zahl zu tun ist. */
export function wohnungenHinweis(d: PlanDaten & Pick<ProjectData, 'wohnungen'>): string {
  const zahl = d.wohnungen;
  if (listenLeer(d)) return zahl > 0 ? 'Wir tragen Haustür, Keller und jede Wohnung ein, dazu je Wohnung einen Schlüssel.' : '';
  const inListe = wohnungenInListe(d);
  if (inListe === zahl) return 'Ihre Türen und Schlüssel sind eingetragen. In den Schritten Türen und Schlüssel ändern Sie alles.';
  const vorbelegt = istVorbelegung(d);
  if (inListe === 0 && !vorbelegt) {
    return 'Ihre eigenen Türen und Schlüssel bleiben, wie sie sind. Fehlen noch Wohnungen, ergänzen Sie sie in den Schritten Türen und Schlüssel.';
  }
  const steht = inListe === 0 ? 'steht noch keine Wohnung' : inListe === 1 ? 'steht 1 Wohnung' : `stehen ${inListe} Wohnungen`;
  const vergleich = `In der Türliste ${steht}, angegeben ${zahl === 1 ? 'ist 1' : `sind ${zahl}`}.`;
  if (vorbelegt) return vergleich;
  return inListe < zahl
    ? `${vergleich} Bitte ergänzen Sie die Türen im Schritt Türen und ihre Schlüssel im Schritt Schlüssel.`
    : `${vergleich} Bitte entfernen Sie überzählige Türen und Schlüssel in den Schritten Türen und Schlüssel, oder ändern Sie hier die Zahl.`;
}

/* ==========================================================================
   Bauform und Maß (REQ-43e, REQ-43f)
   ========================================================================== */

type BauformMasse = Pick<DoorTypeOption, 'id' | 'masseA' | 'masseB'>;

/** Wählbare Maße einer Bauform; solange die Bauform offen ist, gilt die Liste des Doppelzylinders. */
export function masseFuer(bauformen: BauformMasse[], type: string): Pick<DoorTypeOption, 'masseA' | 'masseB'> {
  return bauformen.find((form) => form.id === (type || DOPPELZYLINDER)) ?? { masseA: [], masseB: [] };
}

/** Ein Maß ist offen oder steht in der Liste der Bauform; 30/32 gibt es damit weder im Browser noch am Server. */
export function masseGueltig(door: Pick<DoorEntry, 'type' | 'measureA' | 'measureB'>, bauformen: BauformMasse[]): boolean {
  const { masseA, masseB } = masseFuer(bauformen, door.type);
  const erlaubt = (wert: string, liste: number[]) => wert === '' || liste.some((mm) => String(mm) === wert);
  return erlaubt(door.measureA, masseA) && erlaubt(door.measureB, masseB);
}

/**
 * Andere Bauform wählen: Maße, die es dort nicht gibt, die Gefahrenfunktion und die Zusatzangaben der alten Form fallen
 * weg. Bei ABUS bleibt jedes Maß stehen, solange die neue Form ein Profilzylinder ist; die feste Seite des
 * Halbzylinders gehört nur zu ihm.
 */
export function bauformWechsel(door: DoorEntry, type: string, bauformen: BauformMasse[], marke: ProjectData['desiredSystem'] = ''): Partial<DoorEntry> {
  const rest = { type, gefahrenfunktion: type === DOPPELZYLINDER && door.gefahrenfunktion, details: undefined };
  if (marke === 'abus') {
    const bleibt = istProfilzylinder(type) && istProfilzylinder(door.type);
    const mitInnen = bleibt && type !== HALBZYLINDER && door.type !== HALBZYLINDER;
    return { ...rest, measureA: bleibt ? door.measureA : '', measureB: mitInnen ? door.measureB : '' };
  }
  return {
    ...rest,
    measureA: masseGueltig({ type, measureA: door.measureA, measureB: '' }, bauformen) ? door.measureA : '',
    measureB: masseGueltig({ type, measureA: '', measureB: door.measureB }, bauformen) ? door.measureB : '',
  };
}

/**
 * BKS hat 27 mm nur außen (E-05, REQ-23): Die kurze Seite liegt immer außen, innen ist 27 mm bei BKS nicht wählbar.
 * Liste der Maße innen; bei BKS ohne 27 mm.
 */
export function masseInnenFuer(marke: ProjectData['desiredSystem'], liste: number[]): number[] {
  return marke === 'bks' ? liste.filter((mm) => mm !== 27) : liste;
}

/** Steht bei BKS das Maß 27 mm innen? Das ist ungültig; Browser und Server lehnen es ab. */
export function bksInnen27(marke: ProjectData['desiredSystem'], measureB: string): boolean {
  return marke === 'bks' && measureB === '27';
}

/** Außenmaß bei ABUS aus der Liste wählen: Passt das Innenmaß nicht mehr dazu, bleibt es offen, statt zu springen. */
export function aussenmassWechsel(door: DoorEntry, measureA: string, modell: ProjectData['abusModell']): Partial<DoorEntry> {
  const { innen } = abusMasse({ type: door.type, measureA }, modell);
  return { measureA, measureB: innen.some((mm) => String(mm) === door.measureB) ? door.measureB : '' };
}

/**
 * Marke oder Modell wechseln (A-202): Türnamen, Stückzahl, Bemerkung und Rechte bleiben. Bei ABUS bleibt auch jedes Maß;
 * steht es nicht im Raster des Modells, wird daraus ein Maß auf Anfrage, nie das nächstliegende. BKS und „noch offen“
 * kennen nur die Maße ihrer Liste, BKS innen kein 27 mm (E-05): Was dort fehlt, wird geleert. Bauformen, die es bei der
 * neuen Marke nicht gibt, sind wieder offen. Ein Schloss, das nicht zum neuen ABUS-Modell passt, bleibt stehen, bis der
 * Kunde selbst entscheidet (`schlossKonflikt`). `hinweise` nennt jede Änderung mit dem Namen der Tür.
 */
export function systemWechsel(
  d: Pick<ProjectData, 'doors'> & SystemWahl,
  neu: SystemWahl,
  katalog: DoorTypeOption[],
): { patch: Pick<ProjectData, 'desiredSystem' | 'abusModell' | 'bauart' | 'doors'>; hinweise: string[] } {
  const hinweise: string[] = [];
  const formen = bauformenFuer(neu, katalog);
  const marke = systemName(neu);
  const doors = d.doors.map((door, index) => {
    const name = tuerName(door, index);
    let zeile = door;
    if (!bauformErlaubt(door.type, neu.desiredSystem)) {
      hinweise.push(`${name}: Bitte wählen Sie die Bauform neu. „${bauformLabel(door.type, katalog)}“ gibt es in dieser Auswahl nicht.`);
      zeile = { ...door, ...bauformWechsel(door, '', formen, neu.desiredSystem) };
    }
    if (neu.desiredSystem === 'abus') {
      // Erst mit dem Modell steht das Raster fest; schon gemeldete Maße nennt der Hinweis nicht noch einmal.
      if (neu.abusModell && istAnderesMass(zeile, neu) && !(d.abusModell && istAnderesMass(zeile, d))) {
        const masse = [door.measureA && `außen ${door.measureA}`, door.measureB && `innen ${door.measureB}`].filter(Boolean).join(' / ');
        hinweise.push(`${name}: ${masse} mm ist kein Regelmaß bei ${marke}. Das Maß bleibt als Anfrage stehen.`);
      }
      return zeile;
    }
    const listen = masseFuer(formen, zeile.type);
    const geprueft = (['measureA', 'measureB'] as const).map((seite) => {
      const liste = seite === 'measureA' ? listen.masseA : masseInnenFuer(neu.desiredSystem, listen.masseB);
      const wert = zeile[seite];
      if (wert === '' || liste.some((mm) => String(mm) === wert)) return wert;
      const ort = seite === 'measureA' ? 'außen' : 'innen';
      hinweise.push(`${name}: ${wert} mm ${ort} gibt es ${neu.desiredSystem === 'bks' ? 'bei BKS' : 'in dieser Auswahl'} nicht. Bitte wählen Sie das Maß neu.`);
      return '';
    });
    if (geprueft[0] === zeile.measureA && geprueft[1] === zeile.measureB) return zeile;
    return { ...zeile, measureA: geprueft[0], measureB: geprueft[1] };
  });
  return { patch: { desiredSystem: neu.desiredSystem, abusModell: neu.abusModell, bauart: '', doors }, hinweise };
}

/** BKS liefert die Gefahrenfunktion bei 27 mm außen nur einseitig von außen (content/bks-pz88.json): Hinweis, keine Sperre. */
export function gefahrenfunktionEinseitig(door: DoorEntry, marke: ProjectData['desiredSystem']): boolean {
  return marke === 'bks' && door.measureA === '27';
}

/*
 * Startwert-Abgleich der Versandarten (E-12, REQ-49): Die Beschreibungen nennen jetzt DHL. Die Versandarten liegen im
 * Global „Einstellungen“ als Liste, deshalb reicht der Abgleich je Feld (`GLOBAL_ABGLEICH` im Seed) nicht. Es gilt
 * dieselbe Regel: Nur wo noch genau die frühere Startfassung steht, folgt die Beschreibung content/settings.json.
 */

export interface VersandZeile {
  kennung?: string | null;
  beschreibung?: string | null;
}

/** Startfassung von der ersten Übernahme bis zum 22.12.2026, je Kennung der Versandart. */
export const FRUEHERE_BESCHREIBUNGEN: Readonly<Record<string, string>> = {
  'brief-verfolgt': 'Versand mit Sendungsverfolgung. Geeignet für einzelne Schlüssel.',
  'paket-versichert': 'Versicherter Paketversand mit Sendungsverfolgung.',
};

/**
 * Alle Zeilen mit nachgezogenen Beschreibungen; Preise, Lieferzeiten, Reihenfolge und Zeilen-Kennungen bleiben.
 * `null`, wenn nichts zu tun ist.
 */
export function versandAbgleich<T extends VersandZeile>(zeilen: readonly T[], start: readonly VersandZeile[]): T[] | null {
  let geaendert = false;
  const neu = zeilen.map((zeile) => {
    const frueher = FRUEHERE_BESCHREIBUNGEN[zeile.kennung ?? ''];
    const beschreibung = start.find((s) => s.kennung === zeile.kennung)?.beschreibung;
    if (!frueher || zeile.beschreibung !== frueher || !beschreibung || beschreibung === frueher) return zeile;
    geaendert = true;
    return { ...zeile, beschreibung };
  });
  return geaendert ? neu : null;
}

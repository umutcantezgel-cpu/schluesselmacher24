import type { SystemBestellung, SystemModell, SystemSchlossAngebot, SystemWeg, ZylinderSystemDaten } from './typen';

/* ==========================================================================
   Zylindersysteme mit mehreren Modellen (A-202): ABUS Magtec 1500 und 2500.

   Beide Modelle teilen Maße, Aufpreise, Schlüsselregel und Texte; verschieden sind Name, Grundpreise und Kennung. Der
   Fachkern rechnet darum immer mit den Daten eines Modells: `fuerBestellung` steht am Anfang jeder Funktion, die eine
   Bestellung bekommt. Mehrfach angewandt ändert sich nichts. Systeme ohne Modelle (BKS PZ 88) laufen unverändert durch.
   ========================================================================== */

type MitModellen = Pick<ZylinderSystemDaten, 'modelle'>;

/** Modell zur Kennung; ohne Angabe das erste (Bestellungen von vor A-202). `undefined`, wenn es das Modell nicht gibt. */
export function modellVon(daten: MitModellen, id: string | undefined): SystemModell | undefined {
  return id === undefined ? daten.modelle?.[0] : daten.modelle?.find((m) => m.id === id);
}

/** Daten mit Name, Grundpreisen und Kennung eines Modells; ohne Modelle oder bei unbekannter Kennung unverändert. */
export function fuerModell<D extends MitModellen & Partial<Pick<ZylinderSystemDaten, 'name' | 'regeln' | 'profil'>>>(daten: D, id: string | undefined): D {
  const modell = modellVon(daten, id);
  if (!modell) return daten;
  const { profil, name = '' } = daten;
  const position = (weg: SystemWeg) => profil && { ...profil.position[weg], label: profil.position[weg].label.replace(name, modell.name) };
  return {
    ...daten,
    ...(daten.name === undefined ? {} : { name: modell.name }),
    ...(daten.regeln ? { regeln: { ...daten.regeln, ...modell.regeln } } : {}),
    ...(profil
      ? {
          profil: {
            ...profil,
            kennungPraefix: modell.kennungPraefix ?? profil.kennungPraefix,
            position: { einzel: position('einzel'), sperr: position('sperr') },
          },
        }
      : {}),
  };
}

/** Daten des Modells, das eine Bestellung nennt. */
export function fuerBestellung<D extends MitModellen & Partial<Pick<ZylinderSystemDaten, 'name' | 'regeln' | 'profil'>>>(daten: D, b: Pick<SystemBestellung, 'modell'>): D {
  return fuerModell(daten, b.modell);
}

/** Vorhängeschlösser, die zu einem Modell passen; alle anderen blendet die Auswahl aus. */
export function schloesserZumModell(daten: Pick<ZylinderSystemDaten, 'modelle' | 'schloesser'>, modell: string | undefined): SystemSchlossAngebot[] {
  const id = modellVon(daten, modell)?.id;
  return id === undefined ? [] : (daten.schloesser ?? []).filter((s) => s.modelle.includes(id));
}

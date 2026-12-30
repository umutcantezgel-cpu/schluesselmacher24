import { SYSTEM_GRENZEN } from './grenzen';
import { schloesserZumModell } from './modell';
import type { SystemSchloss, ZylinderSystemDaten } from './typen';

/* ==========================================================================
   Zylindersysteme: Vorhängeschlösser zur gemeinsamen Schließung (A-202).

   Ein Schloss ist eine eigene Position neben den Zylindern: ohne Zylinderlänge, ohne enthaltene Schlüssel und immer mit
   „Preis auf Anfrage“. Den Halbzylinder im Set zählt niemand ein zweites Mal. Welches Schloss zu welchem Modell passt,
   steht in den Daten. Rein, ohne React und ohne Server.
   ========================================================================== */

type SchlossDaten = Pick<ZylinderSystemDaten, 'name' | 'modelle' | 'schloesser'>;

/** Ein Schloss in der Aufstellung. */
export interface SystemSchlossPosten {
  uid: string;
  /** Einsatzort oder „Vorhängeschloss n“. */
  name: string;
  /** „1 × Vorhängeschloss 86TI/45 als Set · … · Preis auf Anfrage“. */
  text: string;
  menge: number;
}

/** Einsatzort eines Schlosses oder „Vorhängeschloss n“. */
export function schlossName(s: Pick<SystemSchloss, 'tuer'>, index: number): string {
  return s.tuer?.trim() || `Vorhängeschloss ${index + 1}`;
}

/** Schlösser einer Schließung zum Anzeigen; unbekannte Artikel stehen als solche da. */
export function schlossZeilen(daten: SchlossDaten, schloesser: SystemSchloss[] = []): SystemSchlossPosten[] {
  return schloesser.map((s, i) => {
    const angebot = daten.schloesser?.find((x) => x.id === s.artikel);
    const menge = Number.isFinite(s.menge) ? Math.max(0, Math.floor(s.menge)) : 0;
    const was = angebot ? `${angebot.titel} · ${angebot.umfang}` : 'unbekanntes Vorhängeschloss';
    return { uid: s.uid, name: schlossName(s, i), menge, text: `${menge} × ${was} · Preis auf Anfrage` };
  });
}

/** Erstes Problem der Schlösser einer Schließung oder `null`; `modell` ist das gewählte Modell. */
export function schloesserProblem(daten: SchlossDaten, modell: string | undefined, schloesser: SystemSchloss[] = []): string | null {
  const passend = schloesserZumModell(daten, modell);
  for (const [i, s] of schloesser.entries()) {
    const name = schlossName(s, i);
    if (!passend.some((x) => x.id === s.artikel)) {
      const titel = daten.schloesser?.find((x) => x.id === s.artikel)?.titel ?? 'Dieses Vorhängeschloss';
      const ersatz = passend.length ? ` Passend ist: ${passend.map((x) => x.titel).join(' oder ')}.` : '';
      return `${name}: ${titel} gibt es bei ${daten.name} nicht.${ersatz}`;
    }
    if (!Number.isInteger(s.menge) || s.menge < 1) return `${name}: Die Stückzahl muss eine ganze Zahl ab 1 sein.`;
    if ((s.tuer ?? '').trim().length > SYSTEM_GRENZEN.tuerZeichen) {
      return `${name}: Die Bezeichnung ist zu lang (höchstens ${SYSTEM_GRENZEN.tuerZeichen} Zeichen).`;
    }
  }
  if (schloesser.reduce((summe, s) => summe + s.menge, 0) > SYSTEM_GRENZEN.schloesserJeGruppe) {
    return `Höchstens ${SYSTEM_GRENZEN.schloesserJeGruppe} Vorhängeschlösser je Zusammenstellung möglich. Für mehr schreiben Sie uns bitte.`;
  }
  return null;
}

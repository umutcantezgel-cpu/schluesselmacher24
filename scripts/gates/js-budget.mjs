#!/usr/bin/env node
/**
 * JS-Budget-Ratsche (A-194 Ü3, Prüftor 1).
 *
 * Summiert je Route die gzip-Größe (Stufe 9) der first-load-Chunks aus
 * .next/diagnostics/route-bundle-stats.json (von `next build` geschrieben) und vergleicht sie mit
 * scripts/gates/js-budget-grundlinie.json. Anstieg über Grundlinie + 1024 Byte: Exit 1 mit Liste.
 *
 * - `--aktualisieren` senkt Werte und nimmt neue Routen auf. Höher setzt es nie.
 * - `--anstieg-erlauben "<Begründung>"` hebt nur die Routen an, die über Grundlinie + Toleranz liegen.
 *   Jede angehobene Route mit altem und neuem Wert landet samt Begründung in `begruendungen`. Liegt keine
 *   Route darüber, bricht der Lauf mit Exit 2 ab. Eine leere Begründung oder eine, die mit „--“ beginnt,
 *   ist ein Bedienfehler (Exit 2).
 * - `--neu-messen "<Begründung>"` misst alle Routen neu und setzt Routen, `zlib` und `zlibFingerabdruck` der
 *   Grundlinie neu; die Begründung landet in `begruendungen`. Nur dieser Schalter schreibt bei abweichendem
 *   Fingerabdruck (oder fehlender Grundlinie). Bei gleichem Fingerabdruck Exit 2, die Datei bleibt unverändert.
 *   Mit `--aktualisieren` oder `--anstieg-erlauben` kombiniert: Exit 2. Jeder Anstieg wird alt → neu gelistet, auch
 *   unter der Toleranz.
 * - Routen ohne Grundlinie und Grundlinien-Routen, die der Build nicht mehr liefert, sind nur Hinweise.
 *   Liegt eine Route mehr als die Toleranz unter der Grundlinie, nennt der Lauf sie ebenfalls als Hinweis
 *   (Exit bleibt 0); `--aktualisieren` senkt sie.
 * - Die gzip-Größen hängen von zlib ab. Die Grundlinie hält darum den Fingerabdruck `zlibFingerabdruck` fest:
 *   die gzip-Größe eines festen Referenzbilds (`referenzPuffer`). Weicht er ab, bricht der Lauf mit Exit 2 ab,
 *   bis `--neu-messen` die Grundlinie neu setzt. Die Versionsnummer `zlib` ist nur Information; eine reine
 *   Versionsänderung bei gleichem Fingerabdruck ist ein Hinweis (Exit bleibt 0).
 * - Exit 2: Stats-Datei, Chunk oder Grundlinie fehlt (letztere ohne `--neu-messen`); Stats oder Grundlinie
 *   kaputt; Grundlinie nicht schreibbar; Fingerabdruck abweichend ohne `--neu-messen`; Bedienfehler bei den Optionen,
 *   auch ein wiederholter Schalter.
 *
 * Ausgeschlossen sind /admin und /api. Die Verwaltung und die Schnittstellen sind keine Besucherseiten,
 * und kein Besucher steuert ihre Größe. Vorlagengrenzen und Seitenfilter aus dem Muster von ceoswoods
 * entfallen bewusst: dieses Tor misst die Summe je Route und ratscht sie.
 *
 * Aufruf: node scripts/gates/js-budget.mjs [--aktualisieren] [--anstieg-erlauben "<Begründung>"]
 *         [--neu-messen "<Begründung>"]
 */
import { existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { leseGrundlinie, leseStats } from './js-budget-dateien.mjs';
import { gzipGroesse, zlibFingerabdruck } from './zlib-fingerabdruck.mjs';

const WURZEL = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const STATS_PFAD = join(WURZEL, '.next/diagnostics/route-bundle-stats.json');
export const GRUNDLINIE_PFAD = join(WURZEL, 'scripts/gates/js-budget-grundlinie.json');
export const TOLERANZ_BYTE = 1024;
export const AUSGESCHLOSSEN = /^\/(admin|api)(\/|$)/;

const kb = (byte) => `${(byte / 1024).toFixed(1).replace('.', ',')} KB`;
const heute = () => new Date().toISOString().slice(0, 10);

/**
 * Summe der gzip-Größen je Route. `lesen(pfad)` liefert den Inhalt eines Chunks.
 * @param {{ route: string, firstLoadChunkPaths: string[] }[]} stats
 * @param {(pfad: string) => Buffer} lesen
 * @returns {Record<string, number>}
 */
export function messeRouten(stats, lesen) {
  const cache = new Map();
  const groesse = (pfad) => {
    if (!cache.has(pfad)) cache.set(pfad, gzipGroesse(lesen(pfad)));
    return cache.get(pfad);
  };
  const messung = {};
  for (const { route, firstLoadChunkPaths } of stats) {
    if (AUSGESCHLOSSEN.test(route)) continue;
    messung[route] = firstLoadChunkPaths.reduce((summe, pfad) => summe + groesse(pfad), 0);
  }
  return messung;
}

/**
 * Vergleich mit der Grundlinie. `anstiege` ergibt Exit 1; `neu`, `fehlend` und `gesenkt` sind nur Hinweise.
 * `gesenkt` sind Routen, die mehr als die Toleranz unter der Grundlinie liegen.
 * @param {Record<string, number>} messung
 * @param {Record<string, number>} routen Grundlinie je Route
 */
export function pruefeAnstieg(messung, routen, toleranz = TOLERANZ_BYTE) {
  const anstiege = Object.entries(messung)
    .filter(([route, wert]) => route in routen && wert > routen[route] + toleranz)
    .map(([route, wert]) => ({ route, grundlinie: routen[route], messung: wert }));
  const gesenkt = Object.entries(messung).filter(([route, wert]) => route in routen && wert < routen[route] - toleranz);
  const neu = Object.keys(messung).filter((route) => !(route in routen));
  const fehlend = Object.keys(routen).filter((route) => !(route in messung));
  return { anstiege, gesenkt, neu, fehlend };
}

/**
 * Neue Grundlinie mit `--aktualisieren`: jeder Wert sinkt höchstens, neue Routen kommen dazu. Nie höher.
 */
export function neueGrundlinie(messung, routen) {
  const neu = { ...routen };
  for (const [route, wert] of Object.entries(messung)) {
    if (!(route in neu) || wert < neu[route]) neu[route] = wert;
  }
  return sortiert(neu);
}

function sortiert(objekt) {
  return Object.fromEntries(Object.entries(objekt).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
}

function begruendungAus(wert, option) {
  const text = wert?.trim();
  if (!text || text.startsWith('--')) {
    throw new Error(`${option} braucht eine Begründung in Anführungszeichen (nicht leer, nicht mit „--“).`);
  }
  return text;
}

/**
 * Optionen aus der Kommandozeile. Wirft bei unbekannten Angaben, fehlenden, leeren oder mit „--“ beginnenden
 * Begründungen, bei wiederholten Schaltern und bei `--neu-messen` zusammen mit anderen Schreibschaltern.
 */
export function lesenOptionen(argumente) {
  const optionen = { aktualisieren: false, begruendung: undefined, neuMessen: undefined };
  const gesetzt = new Set();
  const einmal = (schalter) => {
    if (gesetzt.has(schalter)) throw new Error(`${schalter} nur einmal angeben.`);
    gesetzt.add(schalter);
  };
  for (let i = 0; i < argumente.length; i += 1) {
    const arg = argumente[i];
    if (arg === '--aktualisieren') {
      einmal(arg);
      optionen.aktualisieren = true;
    } else if (arg === '--anstieg-erlauben') {
      einmal(arg);
      i += 1;
      optionen.begruendung = begruendungAus(argumente[i], '--anstieg-erlauben');
    } else if (arg === '--neu-messen') {
      einmal(arg);
      i += 1;
      optionen.neuMessen = begruendungAus(argumente[i], '--neu-messen');
    } else {
      throw new Error(`Unbekannte Option: ${arg}`);
    }
  }
  if (optionen.neuMessen !== undefined && (optionen.aktualisieren || optionen.begruendung !== undefined)) {
    throw new Error('--neu-messen lässt sich nicht mit --aktualisieren oder --anstieg-erlauben kombinieren.');
  }
  return optionen;
}

const fehlerLauf = (zeile) => ({ code: 2, zeilen: [zeile] });

/** Je angehobener Route „alt → neu“ in der Ausgabe. */
const anstiegZeilen = (anstiege) => anstiege.map(({ route, von, auf }) => `  ${route}: ${kb(von)} → ${kb(auf)}`);

/**
 * Ein Lauf der Ratsche: Exit-Code und Ausgabezeilen. Die Pfade sind für Tests und Probeläufe austauschbar.
 * @returns {{ code: number, zeilen: string[] }}
 */
export function laufe(argumente, pfade = {}) {
  const statsPfad = pfade.stats ?? STATS_PFAD;
  const grundlinienPfad = pfade.grundlinie ?? GRUNDLINIE_PFAD;
  const wurzel = pfade.wurzel ?? WURZEL;
  let optionen;
  try {
    optionen = lesenOptionen(argumente);
  } catch (fehler) {
    return fehlerLauf(fehler.message);
  }
  if (!existsSync(statsPfad)) {
    return fehlerLauf(`Stats fehlen: ${statsPfad}. Erst den Build ausführen (npx next build).`);
  }
  const grundlinienDatei = existsSync(grundlinienPfad);
  if (!grundlinienDatei && optionen.neuMessen === undefined) {
    return fehlerLauf(`Grundlinie fehlt: ${grundlinienPfad}. Mit --neu-messen "<Begründung>" anlegen.`);
  }
  let grundlinie = { routen: {}, begruendungen: [] };
  if (grundlinienDatei) {
    try {
      grundlinie = leseGrundlinie(grundlinienPfad);
    } catch (fehler) {
      return fehlerLauf(fehler.message);
    }
  }
  const fingerabdruck = zlibFingerabdruck();
  const alterFingerabdruck = grundlinie.zlibFingerabdruck ?? null;
  if (grundlinienDatei && alterFingerabdruck !== fingerabdruck && optionen.neuMessen === undefined) {
    return fehlerLauf(
      `zlib verhält sich anders (Fingerabdruck ${alterFingerabdruck ?? 'nicht festgehalten'} → ${fingerabdruck}), Grundlinie mit --neu-messen "<Begründung>" neu setzen.`,
    );
  }
  if (grundlinienDatei && alterFingerabdruck === fingerabdruck && optionen.neuMessen !== undefined) {
    return fehlerLauf('Fingerabdruck gleich: Anstiege mit --anstieg-erlauben begründen.');
  }
  const zeilen = [];
  if (grundlinienDatei && alterFingerabdruck === fingerabdruck && grundlinie.zlib !== process.versions.zlib) {
    zeilen.push(`Hinweis: zlib-Version ${grundlinie.zlib ?? 'nicht festgehalten'} → ${process.versions.zlib}, Fingerabdruck gleich.`);
  }
  const lesen = (pfad) => {
    const datei = join(wurzel, pfad);
    if (!existsSync(datei)) throw new Error(`Chunk fehlt: ${pfad}`);
    return readFileSync(datei);
  };
  let messung;
  try {
    messung = messeRouten(leseStats(statsPfad), lesen);
  } catch (fehler) {
    return fehlerLauf(fehler.message);
  }

  const vorher = pruefeAnstieg(messung, grundlinie.routen);
  if (optionen.begruendung && vorher.anstiege.length === 0) {
    return fehlerLauf(`--anstieg-erlauben: nichts zu erlauben, keine Route liegt über Grundlinie + ${TOLERANZ_BYTE} Byte.`);
  }
  const anstiege = optionen.neuMessen === undefined ? vorher.anstiege : pruefeAnstieg(messung, grundlinie.routen, 0).anstiege;
  const anstiegeAlsListe = anstiege.map(({ route, grundlinie: von, messung: auf }) => ({ route, von, auf }));

  let basis = grundlinie;
  if (optionen.neuMessen !== undefined) {
    basis = {
      ...grundlinie,
      zlib: process.versions.zlib,
      zlibFingerabdruck: fingerabdruck,
      routen: sortiert(messung),
      begruendungen: [
        ...grundlinie.begruendungen,
        {
          datum: heute(),
          begruendung: optionen.neuMessen,
          zlib: { von: grundlinie.zlib ?? null, auf: process.versions.zlib },
          zlibFingerabdruck: { von: alterFingerabdruck, auf: fingerabdruck },
          anstiege: anstiegeAlsListe,
        },
      ],
    };
    zeilen.push(`Neu gemessen, Begründung gespeichert: ${Object.keys(messung).length} Route(n).`, ...anstiegZeilen(anstiegeAlsListe));
  } else if (optionen.aktualisieren || optionen.begruendung) {
    const routen = optionen.aktualisieren ? neueGrundlinie(messung, grundlinie.routen) : { ...grundlinie.routen };
    const begruendungen = [...grundlinie.begruendungen];
    if (optionen.begruendung) {
      for (const { route, messung: auf } of vorher.anstiege) routen[route] = auf;
      begruendungen.push({ datum: heute(), begruendung: optionen.begruendung, anstiege: anstiegeAlsListe });
      zeilen.push(`Angehoben, Begründung gespeichert: ${vorher.anstiege.length} Route(n).`, ...anstiegZeilen(anstiegeAlsListe));
    }
    basis = {
      ...grundlinie,
      zlib: process.versions.zlib,
      zlibFingerabdruck: fingerabdruck,
      routen: sortiert(routen),
      begruendungen,
    };
  }
  if (basis !== grundlinie) {
    try {
      writeFileSync(grundlinienPfad, `${JSON.stringify(basis, null, 2)}\n`);
    } catch (fehler) {
      return fehlerLauf(`Grundlinie nicht schreibbar: ${grundlinienPfad} (${fehler.code ?? 'unbekannt'})`);
    }
    zeilen.push(`Grundlinie geschrieben: ${grundlinienPfad} (${Object.keys(basis.routen).length} Routen).`);
  }

  const befund = pruefeAnstieg(messung, basis.routen);
  if (befund.anstiege.length > 0) {
    zeilen.push(`JS-Budget ROT – ${befund.anstiege.length} Route(n) über Grundlinie + ${TOLERANZ_BYTE} Byte:`);
    for (const { route, grundlinie: von, messung: auf } of befund.anstiege) {
      zeilen.push(`  ${route}: ${kb(auf)} gzip, Grundlinie ${kb(von)} (+${auf - von} B)`);
    }
    zeilen.push('Ein Anstieg braucht eine Begründung: --anstieg-erlauben "<Begründung>" (landet in der Grundlinie).');
  } else {
    zeilen.push(`JS-Budget GRÜN – ${Object.keys(messung).length} Routen, keine über Grundlinie + ${TOLERANZ_BYTE} Byte.`);
  }
  if (befund.neu.length > 0) {
    zeilen.push(`Hinweis, ohne Grundlinie: ${befund.neu.join(', ')} (mit --aktualisieren aufnehmen).`);
  }
  if (befund.fehlend.length > 0) {
    zeilen.push(`Hinweis, in der Grundlinie, aber nicht im Build: ${befund.fehlend.join(', ')}.`);
  }
  if (befund.gesenkt.length > 0) {
    zeilen.push(
      `Hinweis: ${befund.gesenkt.length} Route(n) mehr als ${TOLERANZ_BYTE} Byte unter der Grundlinie – mit --aktualisieren senken.`,
    );
  }
  return { code: befund.anstiege.length > 0 ? 1 : 0, zeilen };
}

/** Hauptprogramm nur, wenn der aufgerufene Pfad (auch über einen Symlink) auf diese Datei zeigt. */
export function istHauptprogramm(argv1, dateiUrl) {
  if (!argv1) return false;
  try {
    return realpathSync(argv1) === realpathSync(fileURLToPath(dateiUrl));
  } catch {
    return false;
  }
}

if (istHauptprogramm(process.argv[1], import.meta.url)) {
  const { code, zeilen } = laufe(process.argv.slice(2));
  (code === 2 ? console.error : console.log)(zeilen.join('\n'));
  process.exit(code);
}

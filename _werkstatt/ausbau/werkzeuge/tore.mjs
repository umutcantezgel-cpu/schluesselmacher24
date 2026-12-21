// tore.mjs – Tor-Auswertung der Prüfwerkzeuge lighthouse.mjs, ladeweg.mjs und bewegung.mjs (reine Funktionen).
// Nur Node-Bordmittel: tore.test.mjs läuft ohne Browser, ohne Pakete unter /root und als Nutzer ubuntu.
// Inhalt: Median und Zahlenformat · Lighthouse-Budget und Grundlinie der Leistung · Ratsche Ladeweg (blockierende
// Bytes, Vollständigkeit vor dem Schreiben) · Bildrate (verworfene Bilder, GPU-Hinweis, Ergebniszelle) · Aufrufhilfen
// (Hauptprogramm über realpath, Schalterprüfung mit Positionsargumenten und booleschen Schaltern).
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Zahl mit Komma als Dezimaltrennzeichen und fester Stellenzahl. */
export const fmt = (n, stellen) => n.toFixed(stellen).replace('.', ',');

/** Median über endliche Zahlen; null, wenn keine vorhanden ist. */
export function median(liste) {
  const s = liste.filter((v) => typeof v === 'number' && Number.isFinite(v)).sort((a, b) => a - b);
  if (!s.length) return null;
  const n = s.length;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}

// ---- Lighthouse: festes Budget und Grundlinie der Leistung

/** Festes Budget (Auftrag Abschnitt 0): mobil Leistung ≥ 90, LCP ≤ 2.500 ms, CLS ≤ 0,1, INP ≤ 200 ms; Kategorien je 100. */
export const BUDGET = { leistung: 90, kategorie: 100, lcp: 2500, cls: 0.1, inp: 200 };
/** Punkte Leistung unter der Grundlinie. Ein Median aus wenigen Läufen streut um einige Punkte. */
export const LEISTUNG_TOLERANZ = 5;

/** Budget auf dem Median. ok ist true, false oder null (nicht gemessen). INP ist nicht Pflicht, wenn es fehlt. */
export function budgetPruefen(s, profil) {
  const m = (k) => s[k]?.median ?? null;
  const pruefungen = [];
  const pruefe = (name, wert, grenze, ok, pflicht = true) => pruefungen.push({
    name, wert, grenze, ok: wert === null ? null : ok(wert), pflicht,
  });
  if (profil === 'mobil') {
    pruefe('Leistung', m('leistung'), `mindestens ${BUDGET.leistung}`, (v) => v >= BUDGET.leistung);
    pruefe('LCP', m('lcp'), `höchstens ${BUDGET.lcp} ms`, (v) => v <= BUDGET.lcp);
    pruefe('CLS', m('cls'), `höchstens ${fmt(BUDGET.cls, 1)}`, (v) => v <= BUDGET.cls);
    pruefe('INP', m('inp'), `höchstens ${BUDGET.inp} ms`, (v) => v <= BUDGET.inp, false);
  }
  pruefe('Barrierefreiheit', m('barrierefreiheit'), `${BUDGET.kategorie}`, (v) => v >= BUDGET.kategorie);
  pruefe('Best Practices', m('bestPractices'), `${BUDGET.kategorie}`, (v) => v >= BUDGET.kategorie);
  pruefe('SEO', m('seo'), `${BUDGET.kategorie}`, (v) => v >= BUDGET.kategorie);
  return pruefungen;
}

/** Verletzungen des festen Budgets auf dem Median. Nicht gemessen (ok null) gilt nicht als Verletzung. */
export function budgetVerletzungen(ergebnisse) {
  return ergebnisse.flatMap((r) => r.pruefungen.filter((p) => p.ok === false).map((p) => ({ ansicht: r.ansicht, ...p })));
}

/**
 * Leistung gegen Grundlinie. basis: { ansicht: Leistungs-Median der Grundlinie }, nur Ansichten mit Grundlinie.
 * ok false = mehr als LEISTUNG_TOLERANZ Punkte darunter; ok null = in diesem Lauf nicht gemessen.
 */
export function leistungGrundlinieVergleichen(ergebnisse, basis) {
  return ergebnisse
    .filter((r) => typeof basis[r.ansicht] === 'number')
    .map((r) => {
      const alt = basis[r.ansicht];
      const neu = r.statistik.leistung?.median ?? null;
      return {
        ansicht: r.ansicht, grundlinie: alt, aktuell: neu, ok: neu === null ? null : neu >= alt - LEISTUNG_TOLERANZ,
      };
    });
}

// ---- Ladeweg: Ratsche „blockierende Bytes“ je Route

/** Toleranz: größer von 5 % und 2 KB (Messrauschen der Übertragung). */
export const RATSCHE_PROZENT = 5;
export const RATSCHE_MIN_KB = 2;
export const toleranzKB = (basis) => Math.max((basis * RATSCHE_PROZENT) / 100, RATSCHE_MIN_KB);
/** Anstieg über Grundlinie + Toleranz ist ein Befund. */
export const ueberGrenze = (aktuell, basis) => aktuell > basis + toleranzKB(basis);
/** Senkung um mehr als die Toleranz: die Grundlinie darf nur dann sinken. */
export const unterGrenze = (aktuell, basis) => aktuell < basis - toleranzKB(basis);

/** Ratsche-Wert einer Route in KB. Ohne FCP gab es keine Messung: null, nicht 0. */
export function ratschenWert(z) {
  if (z.fcp === null || z.fcp === undefined) return null;
  return typeof z.blockierendKB === 'number' ? z.blockierendKB : null;
}

/** Vergleich mit der Grundlinie je Route. ok false = Anstieg über Grenze, null = nicht gemessen. */
export function ratschenVergleichen(zusammenfassung, grundlinie) {
  return zusammenfassung
    .filter((z) => typeof grundlinie.routen?.[z.ansicht]?.blockierendKB === 'number')
    .map((z) => {
      const grundwert = grundlinie.routen[z.ansicht].blockierendKB;
      const aktuell = ratschenWert(z);
      return {
        ansicht: z.ansicht, grundlinie: grundwert, aktuell, ok: aktuell === null ? null : !ueberGrenze(aktuell, grundwert),
      };
    });
}

/** Routen der Grundlinie, die in diesem Lauf nicht vorkommen (nur ein Hinweis). */
export function ratschenFehlend(zusammenfassung, grundlinie) {
  const gemessen = new Set(zusammenfassung.map((z) => z.ansicht));
  return Object.keys(grundlinie.routen ?? {}).filter((r) => !gemessen.has(r));
}

/** Grundlinie nur senken (mehr als die Toleranz darunter) oder um neue Routen ergänzen. */
export function ratschenSenken(zusammenfassung, grundlinie) {
  const routen = { ...(grundlinie.routen ?? {}) };
  let geaendert = false;
  for (const z of zusammenfassung) {
    const aktuell = ratschenWert(z);
    if (aktuell === null) continue;
    const alt = routen[z.ansicht]?.blockierendKB;
    if (typeof alt !== 'number' || unterGrenze(aktuell, alt)) {
      routen[z.ansicht] = { blockierendKB: aktuell };
      geaendert = true;
    }
  }
  return { grundlinie: { werkzeug: 'ladeweg', routen }, geaendert };
}

// ---- Bewegung: verworfene Bilder (bildrate)

/** Schwelle des Tors bildrate in Prozent verworfener Bilder. */
export const BILDRATE_SCHWELLE = 5;
export const ueberSchwelle = (anteil) => anteil > BILDRATE_SCHWELLE;

/** Verworfene Bilder aus rAF-Zeitstempeln: je Abstand max(0; round(Abstand / 16,67) − 1). Anteil in Prozent. */
export function verworfenUndAnteil(zeiten) {
  let verworfen = 0;
  for (let i = 1; i < zeiten.length; i += 1) {
    verworfen += Math.max(0, Math.round((zeiten[i] - zeiten[i - 1]) / 16.67) - 1);
  }
  const gezeichnet = zeiten.length;
  return { gezeichnet, verworfen, anteil: (verworfen / Math.max(1, gezeichnet + verworfen)) * 100 };
}

/** Software-Renderer (SwiftShader, llvmpipe) oder kein Renderer nachweisbar zählen als „ohne GPU“. */
const SOFTWARE_RENDERER = /SwiftShader|llvmpipe|softpipe|Software/i;
export const ohneGpu = (renderer) => renderer === null || SOFTWARE_RENDERER.test(renderer);
/** Ergebnis des Tors bildrate. Ohne GPU gibt es kein Urteil, auch nicht unter der Schwelle. */
export const bildrateErgebnis = (ueber, ohneGpuFlag) => {
  if (ohneGpuFlag) return 'nicht bewertbar (Richtwert)';
  return ueber ? 'über Schwelle' : 'innerhalb Schwelle';
};

// ---- Ladeweg: Vollständigkeit vor dem Schreiben der Grundlinie

/** --aktualisieren schreibt nur bei einem vollständigen Lauf: kein technischer Fehler, je Route mindestens 3 Läufe. */
export const laufVollstaendig = (erfolgreicheLaeufeJeRoute, technischFehler) => technischFehler === 0
  && erfolgreicheLaeufeJeRoute.every((n) => n >= 3);

// ---- Aufrufhilfen

/** Ist die aufrufende Datei das Hauptprogramm? Beide Seiten über realpath, damit Symlinks nicht stören. */
export function istHauptprogramm(importMetaUrl) {
  const eintrag = process.argv[1];
  if (!eintrag) return false;
  try {
    return realpathSync(eintrag) === realpathSync(fileURLToPath(importMetaUrl));
  } catch {
    return false;
  }
}

/**
 * Schalterprüfung. Exit 2 bei: unbekanntem --name; Token mit einfachem Strich, Gedanken- oder Halbgeviertstrich
 * vorn (-streng, —streng, –streng; auch als Wert); mehr Positionsargumenten als `positionen` (Standard: beliebig).
 * Wertegrammatik wie argumente() in lib.mjs: --name nimmt das folgende Token als Wert, außer es beginnt mit „--“
 * oder --name steht in `ohneWert` (boolesche Schalter wie --streng). So zählt ein Wort nach --streng als Positions-
 * argument und nicht still als dessen Wert. Abweichung zu argumente(): ein Wert mit vorangestelltem Strich wird
 * abgewiesen (z. B. --dauer -5 oder --selektor "-x"). Rückwärtskompatibel: die letzten Parameter sind optional.
 */
export function pruefeOptionen(argv, erlaubt, positionen = Infinity, ohneWert = []) {
  const fehler = (text) => { console.error(`Bedienfehler: ${text}`); process.exit(2); };
  const falsch = argv.find((t) => /^[-–—]/.test(t) && !t.startsWith('--'));
  if (falsch !== undefined) fehler(`„${falsch}“ ist weder Schalter (--name) noch ein Wert ohne führenden Strich`);
  const ohneSchalter = [];
  for (let i = 0; i < argv.length; i += 1) {
    const t = argv[i];
    if (!t.startsWith('--')) {
      ohneSchalter.push(t);
      continue;
    }
    const name = t.slice(2);
    if (!erlaubt.includes(name)) fehler(`unbekannter Schalter --${name} (erlaubt: ${erlaubt.map((n) => `--${n}`).join(', ')})`);
    const naechstes = argv[i + 1];
    if (!ohneWert.includes(name) && naechstes !== undefined && !naechstes.startsWith('--')) i += 1;
  }
  if (ohneSchalter.length > positionen) {
    fehler(`zu viele Argumente ohne Schalter: „${ohneSchalter[positionen]}“ (erlaubt: ${positionen})`);
  }
}

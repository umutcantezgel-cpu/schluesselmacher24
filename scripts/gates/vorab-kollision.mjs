#!/usr/bin/env node
/**
 * Vorab-Kollision (A-194 Ü3, Prüftor 2).
 *
 * Liest den fertigen Build (.next/prerender-manifest.json und .next/routes-manifest.json) und meldet jede
 * vorab erzeugte Adresse, deren Fassung nicht von der Route stammt, die für sie zuständig ist: die feste
 * Route der Adresse, sonst die erste passende dynamische Route in der Reihenfolge des Builds (nach Genauigkeit).
 *
 * Grenze fest/dynamisch: „feste Route“ ist jede Adresse ohne Platzhalter (routes-manifest, staticRoutes).
 * Next bevorzugt sie vor jeder dynamischen Route. „Dynamisch“ ist eine Adresse, deren Quelle (srcRoute)
 * eine andere Route ist als die Adresse selbst; „feste Seite“ ist eine Adresse mit Quelle gleich Adresse
 * oder ganz ohne Quelle. Ein Catch-all (`[...x]`, `[[...x]]`) trifft mehrere Segmente und deckt darum
 * fast jede Adresse ab; der Hinweis auf feste Routen nimmt ihn deshalb aus.
 *
 * Grenze Manifest: Das Vorab-Manifest führt jede Adresse nur einmal. Erzeugen zwei dynamische Routen dieselbe
 * Adresse, zeigt es nur einen Eintrag. Das Tor meldet dann nur, wenn die eingetragene Route nicht die
 * zuständige ist.
 *
 * Hinweise (Exit bleibt 0): feste Routen, deren Adresse ein Muster einer dynamischen Route ohne Catch-all
 * trifft. Die feste Seite gewinnt dort, die dynamische Route erzeugt diese Adresse nicht. Das ist kein Fehler,
 * aber eine Stelle, an der eine spätere Änderung der Route Kollisionen auslösen kann.
 *
 * Exit 1 bei Kollision. Exit 2, wenn der Build fehlt, ein Manifest eine andere Form hat, keine Adresse enthält oder
 * eine Adresse aus einer anderen Route keine zuständige Route findet: dann prüft das Tor nichts und darf nicht grün sein.
 * Aufruf: node scripts/gates/vorab-kollision.mjs
 */
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const WURZEL = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const BAU_PFAD = join(WURZEL, '.next');
const CATCH_ALL = /\[\[?\.\.\./;
/** Sonderdateien von Next (Bild-, Icon-, Sitemap-, robots- und Manifest-Routen) als letztes Segment, auch mit Hash-Endung. */
const SONDERDATEI = /\/(opengraph-image|twitter-image|icon|apple-icon|sitemap|robots|manifest)(-[a-z0-9]+)?(\.[a-z0-9]+)?$/;

/**
 * Kollisionen zwischen vorab erzeugter Fassung und zuständiger Route.
 * @param {{ routes?: Record<string, { srcRoute?: string | null }> }} vorab prerender-manifest.json
 * @param {{ staticRoutes?: { page: string }[], dynamicRoutes?: { page: string, regex: string }[] }} routen routes-manifest.json
 * `zustaendig` ist null, wenn keine Route die Adresse trifft.
 * @returns {{ adresse: string, quelle: string, zustaendig: string | null }[]}
 */
export function kollisionen(vorab, routen) {
  const feste = new Set((routen.staticRoutes ?? []).map((r) => r.page));
  const dynamische = (routen.dynamicRoutes ?? []).map((r) => ({ seite: r.page, muster: new RegExp(r.regex) }));
  const funde = [];
  for (const [adresse, eintrag] of Object.entries(vorab.routes ?? {})) {
    const quelle = eintrag.srcRoute;
    if (!quelle || quelle === adresse) continue; // feste Seite: keine Zuordnung nötig
    const zustaendig = feste.has(adresse) ? adresse : dynamische.find((r) => r.muster.test(adresse))?.seite;
    if (zustaendig !== quelle) funde.push({ adresse, quelle, zustaendig: zustaendig ?? null });
  }
  return funde;
}

/**
 * Zählt die vorab erzeugten Adressen: aus dynamischen Routen (Quelle ist eine andere Route) und feste Seiten
 * (Quelle ist die Adresse selbst oder fehlt).
 */
export function zaehleAdressen(vorab) {
  const eintraege = Object.entries(vorab.routes ?? {});
  const dynamisch = eintraege.filter(([adresse, e]) => e.srcRoute && e.srcRoute !== adresse).length;
  return { dynamisch, fest: eintraege.length - dynamisch };
}

/**
 * Feste Routen, deren Adresse ein Muster einer dynamischen Route ohne Catch-all trifft. Nur Hinweise.
 * @returns {{ adresse: string, dynamisch: string }[]}
 */
export function festeHinweise(routen) {
  const dynamische = (routen.dynamicRoutes ?? [])
    .filter((r) => !CATCH_ALL.test(r.page))
    .map((r) => ({ seite: r.page, muster: new RegExp(r.regex) }));
  return (routen.staticRoutes ?? []).flatMap(({ page }) => {
    if (SONDERDATEI.test(page)) return [];
    const treffer = dynamische.find((r) => r.muster.test(page));
    return treffer ? [{ adresse: page, dynamisch: treffer.seite }] : [];
  });
}

const istObjekt = (wert) => wert !== null && typeof wert === 'object' && !Array.isArray(wert);
const listeMit = (liste, felder) =>
  Array.isArray(liste) && liste.every((e) => istObjekt(e) && felder.every((f) => typeof e[f] === 'string'));

/** Form des Vorab-Manifests: `routes` ist ein Objekt, jeder Eintrag hat `srcRoute` (Text oder null). */
export function istVorabForm(vorab) {
  return (
    istObjekt(vorab) &&
    istObjekt(vorab.routes) &&
    Object.values(vorab.routes).every((e) => istObjekt(e) && 'srcRoute' in e && (typeof e.srcRoute === 'string' || e.srcRoute === null))
  );
}

/** Form des Routen-Manifests: `staticRoutes` mit `page`, `dynamicRoutes` mit `page` und einem Muster, das sich bauen lässt. */
export function istRoutenForm(routen) {
  if (!istObjekt(routen) || !listeMit(routen.staticRoutes, ['page']) || !listeMit(routen.dynamicRoutes, ['page', 'regex'])) {
    return false;
  }
  return routen.dynamicRoutes.every((r) => {
    try {
      new RegExp(r.regex);
      return true;
    } catch {
      return false;
    }
  });
}

/** Liest ein Manifest. Kein JSON oder nicht in der erwarteten Form: `fehler` mit dem Pfad. */
function leseManifest(pfad, form) {
  try {
    const daten = JSON.parse(readFileSync(pfad, 'utf8'));
    if (!form(daten)) return { fehler: `Manifest kaputt: ${pfad}` };
    return { daten };
  } catch {
    return { fehler: `Manifest kaputt: ${pfad}` };
  }
}

/**
 * Ein Lauf des Tors: Exit-Code und Ausgabezeilen.
 * @returns {{ code: number, zeilen: string[] }}
 */
export function laufe(bauPfad = BAU_PFAD) {
  const vorabPfad = join(bauPfad, 'prerender-manifest.json');
  const routenPfad = join(bauPfad, 'routes-manifest.json');
  if (!existsSync(vorabPfad) || !existsSync(routenPfad)) {
    return {
      code: 2,
      zeilen: [`Kein Build unter ${bauPfad}: prerender-manifest.json oder routes-manifest.json fehlt. Erst den Build ausführen.`],
    };
  }
  const vorabLesen = leseManifest(vorabPfad, istVorabForm);
  const routenLesen = leseManifest(routenPfad, istRoutenForm);
  const kaputt = vorabLesen.fehler ?? routenLesen.fehler;
  if (kaputt) return { code: 2, zeilen: [kaputt] };
  const vorab = vorabLesen.daten;
  const routen = routenLesen.daten;
  const funde = kollisionen(vorab, routen);
  const { dynamisch, fest } = zaehleAdressen(vorab);
  if (dynamisch + fest === 0) return { code: 2, zeilen: [`Manifest ohne Adressen: ${vorabPfad}`] };
  const verwaist = funde.filter(({ zustaendig }) => zustaendig === null);
  if (verwaist.length > 0) {
    return { code: 2, zeilen: [`Keine zuständige Route für ${verwaist.map(({ adresse }) => adresse).join(', ')}: ${routenPfad}`] };
  }
  const zaehl = `${dynamisch} Adressen aus dynamischen Routen (${fest} feste Seiten)`;
  const zeilen = [];
  if (funde.length === 0) {
    zeilen.push(`Vorab-Kollision GRÜN – ${zaehl}, jede mit der Fassung ihrer zuständigen Route.`);
  } else {
    zeilen.push(`Vorab-Kollision ROT – ${zaehl}, ${funde.length} davon mit der Fassung einer falschen Route:`);
    for (const { adresse, quelle, zustaendig } of funde) {
      zeilen.push(`  ${adresse}: Fassung von ${quelle}, zuständig ist ${zustaendig}`);
    }
  }
  for (const { adresse, dynamisch: muster } of festeHinweise(routen)) {
    zeilen.push(`Hinweis: feste Route ${adresse} liegt im Muster von ${muster} (ohne Catch-all); die feste Seite hat Vorrang.`);
  }
  return { code: funde.length === 0 ? 0 : 1, zeilen };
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
  const { code, zeilen } = laufe();
  (code === 2 ? console.error : console.log)(zeilen.join('\n'));
  process.exit(code);
}

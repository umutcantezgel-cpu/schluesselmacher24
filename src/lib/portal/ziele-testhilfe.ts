import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

/*
 * Nur für Tests (liest das Dateisystem): Hat eine interne Adresse eine Seite? Geteilt von den Tests des Portals und
 * der Ratgeber. Feste Routen genügen; bei dynamischen Routen muss der Eintrag in den Daten stehen.
 */

const WURZEL = path.resolve(__dirname, '../../..');
const SEITEN = path.join(WURZEL, 'src/app/(site)');

function lies<T>(datei: string): T {
  return JSON.parse(readFileSync(path.join(WURZEL, 'content', datei), 'utf8')) as T;
}

const ratgeber = new Set([
  ...lies<Array<{ slug: string }>>('guides.json').map((g) => g.slug),
  ...lies<{ beitraege: Array<{ slug: string }> }>('ratgeber-beitraege.json').beitraege.map((g) => g.slug),
]);
const anleitungen = new Set(
  lies<Array<{ slug: string; published?: boolean }>>('tutorials.json')
    .filter((t) => t.published !== false)
    .map((t) => t.slug),
);
const leistungen = new Set(
  lies<Array<{ area: string; slug: string; active?: boolean }>>('service-pages.json')
    .filter((s) => s.active !== false)
    .map((s) => `${s.area}/${s.slug}`),
);
const festartikel = new Set(lies<{ artikel: Array<{ slug: string }> }>('festartikel.json').artikel.map((a) => a.slug));
const branchen = new Set(lies<Array<{ slug: string }>>('branchen.json').map((b) => b.slug));

/** Alle Seitenvorlagen ohne dynamischen Teil. */
const FESTE_ROUTEN = new Set(
  (readdirSync(SEITEN, { recursive: true, encoding: 'utf8' }) as string[])
    .map((name) => path.join(SEITEN, name))
    .filter((datei) => datei.endsWith(`${path.sep}page.tsx`) && statSync(datei).isFile())
    .map((datei) => path.relative(SEITEN, path.dirname(datei)).split(path.sep).filter(Boolean))
    .filter((teile) => !teile.some((teil) => teil.startsWith('[')))
    .map((teile) => teile.join('/')),
);

export function zielVorhanden(href: string): boolean {
  const pfad = href.split(/[#?]/)[0];
  if (!pfad.startsWith('/')) return false;
  const teile = pfad.split('/').filter(Boolean);
  if (teile.length === 0) return true;
  if (teile.length === 2) {
    const [bereich, slug] = teile;
    if (bereich === 'ratgeber') return ratgeber.has(slug);
    if (bereich === 'tutorials') return anleitungen.has(slug);
    if (bereich === 'branchen') return branchen.has(slug);
    if (bereich === 'artikel') return festartikel.has(slug);
    if (bereich === 'tuer-und-schliesstechnik' || bereich === 'sicherheitstechnik') {
      if (leistungen.has(`${bereich}/${slug}`)) return true;
    }
  }
  return FESTE_ROUTEN.has(teile.join('/'));
}

/** Text der zitierten Stelle: bei JSON-Dateien der Eintrag mit dieser Kennung (oder dieser Schlüssel), sonst die Datei. */
export function quellText(quelle: string): string {
  const [pfad, anker] = quelle.split('#');
  const roh = readFileSync(path.join(WURZEL, pfad), 'utf8');
  if (!anker || !pfad.endsWith('.json')) return roh;
  const daten = JSON.parse(roh) as unknown;
  const liste = Array.isArray(daten) ? daten : Object.values(daten as Record<string, unknown>).find(Array.isArray);
  const eintrag = Array.isArray(liste)
    ? liste.find((e: { id?: string; slug?: string }) => e?.id === anker || e?.slug === anker)
    : undefined;
  const wert = eintrag ?? (Array.isArray(daten) ? undefined : (daten as Record<string, unknown>)[anker]);
  if (wert === undefined) throw new Error(`Anker fehlt: ${quelle}`);
  return JSON.stringify(wert);
}

import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { pathToRegexp } from 'next/dist/compiled/path-to-regexp';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/*
 * Kopfzeilen der Seite (FA-25-20, FA-SEO-01C): `next.config.ts` bindet die Regel aus
 * `suchmaschinenKopfzeilen()` ein. Jede Umgebung außer der Produktionsdomain liefert
 * `X-Robots-Tag: noindex`; die Sicherheitskopfzeilen bleiben daneben stehen.
 */

type Regel = { source: string; missing?: Array<{ type: string; value: string }>; headers: Array<{ key: string; value: string }> };

async function regeln(): Promise<Regel[]> {
  vi.resetModules();
  const { default: config } = await import('../../next.config');
  return (await config.headers!()) as Regel[];
}

/** `aktiv` aus scripts/schaufenster.json, wie es im Repository steht. */
const dateiAktiv = (JSON.parse(readFileSync(path.join(process.cwd(), 'scripts', 'schaufenster.json'), 'utf8')) as { aktiv: boolean }).aktiv;

const noindex = (liste: Regel[]) => liste.filter((r) => r.headers.some((h) => h.key === 'X-Robots-Tag' && /noindex/.test(h.value)));

describe('Kopfzeilen aus next.config.ts', () => {
  // next.config.ts setzt SM24_SCHAUFENSTER_DATEI; so stellt unstubAllEnvs den vorherigen Stand wieder her.
  beforeEach(() => {
    vi.stubEnv('SM24_SCHAUFENSTER_DATEI', undefined);
    vi.stubEnv('SM24_SCHAUFENSTER', undefined);
    vi.stubEnv('DATABASE_URL', undefined);
    vi.stubEnv('POSTGRES_URL', undefined);
    vi.stubEnv('SM24_DATA', undefined);
  });
  afterEach(() => vi.unstubAllEnvs());

  it('setzt den Schaufenster-Schalter aus scripts/schaufenster.json in den Server-Code ein (FA-VORSCHAU-ADMIN)', async () => {
    vi.resetModules();
    const { default: config } = await import('../../next.config');
    expect(config.env?.SM24_SCHAUFENSTER_DATEI).toBe(dateiAktiv ? '1' : '0');
    // headers() läuft im Build-Prozess: dort derselbe Wert über process.env.
    expect(process.env.SM24_SCHAUFENSTER_DATEI).toBe(dateiAktiv ? '1' : '0');
  });

  it('Vorschau mit Verwaltung (Produktion mit Datenbank, Schalter an): noindex für jede Adresse', async () => {
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('VERCEL_ENV', 'production');
    vi.stubEnv('DATABASE_URL', 'postgres://pooler/db');
    vi.stubEnv('SM24_SCHAUFENSTER', '1');
    const [regel] = noindex(await regeln());
    expect(regel.source).toBe('/:path*');
    expect(regel.missing).toBeUndefined();

    // Schalter aus: voller Betrieb, die Produktionsdomain ist ausgenommen.
    vi.stubEnv('SM24_SCHAUFENSTER', '0');
    expect(noindex(await regeln())[0].missing).toHaveLength(1);
  });

  it('Vorschau auf Vercel: noindex für jede Adresse, ohne Ausnahme', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('VERCEL_ENV', 'preview');
    const treffer = noindex(await regeln());
    expect(treffer).toHaveLength(1);
    expect(treffer[0].source).toBe('/:path*');
    expect(treffer[0].missing).toBeUndefined();
  });

  it('eigener Server ohne Schalter: noindex für jede Adresse', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('VERCEL', '');
    vi.stubEnv('SM24_INDEXIERUNG', '');
    expect(noindex(await regeln())[0]?.missing).toBeUndefined();
  });

  it('erlaubte Indexierung: noindex nur noch außerhalb der Produktionsdomain', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('VERCEL', '');
    vi.stubEnv('SM24_INDEXIERUNG', 'an');
    const [regel] = noindex(await regeln());
    expect(regel.missing).toHaveLength(1);
    const muster = new RegExp(`^${regel.missing![0].value}$`);
    expect(muster.test('schluesselmacher24.de')).toBe(true);
    expect(muster.test('www.schluesselmacher24.de')).toBe(true);
    // Fremde und ähnliche Hosts bekommen die Kopfzeile weiter.
    expect(muster.test('schluesselmacher24.vercel.app')).toBe(false);
    expect(muster.test('schluesselmacher24.de.example.org')).toBe(false);
    expect(muster.test('vorschau.schluesselmacher24.de')).toBe(false);
  });

  it('lässt die Sicherheitskopfzeilen stehen', async () => {
    const liste = await regeln();
    expect(liste.some((r) => r.headers.some((h) => h.key === 'Content-Security-Policy'))).toBe(true);
    expect(liste.some((r) => r.headers.some((h) => h.key === 'Strict-Transport-Security'))).toBe(true);
    const allgemein = liste.find((r) => r.source === '/(.*)')!.headers;
    const wert = (key: string) => allgemein.find((h) => h.key === key)?.value;
    expect(wert('Cross-Origin-Opener-Policy')).toBe('same-origin');
    expect(wert('X-Content-Type-Options')).toBe('nosniff');
    expect(wert('Permissions-Policy')).toMatch(/camera=\(\).*payment=\(\)/);
  });

  /*
   * KI-Berater (A-125): Nur /ki-berater darf WebAssembly übersetzen und die Modelldateien laden. Die Regel steht
   * hinter der allgemeinen, damit sie deren Richtlinie überschreibt; alle anderen Seiten bleiben ohne beides.
   */
  it('erweitert die Richtlinie nur für den KI-Berater', async () => {
    const liste = await regeln();
    const csp = (r: Regel) => r.headers.find((h) => h.key === 'Content-Security-Policy')?.value ?? '';
    const allgemein = liste.findIndex((r) => r.source === '/(.*)');
    const berater = liste.findIndex((r) => r.source === '/ki-berater');
    expect(allgemein).toBeGreaterThanOrEqual(0);
    expect(berater).toBeGreaterThan(allgemein);
    const a = csp(liste[allgemein]);
    const b = csp(liste[berater]);
    expect(a).not.toContain('wasm-unsafe-eval');
    expect(a).not.toContain('huggingface');
    expect(b).toMatch(/script-src [^;]*'wasm-unsafe-eval'/);
    expect(b).not.toMatch(/script-src [^;]*'unsafe-eval'/);
    expect(b).toMatch(/connect-src 'self'[^;]* https:\/\/huggingface\.co [^;]*https:\/\/raw\.githubusercontent\.com/);
    // Keine Freigabe für beliebige Hosts.
    expect(b).not.toMatch(/connect-src [^;]*(https:(;| )|\*(;| ))/);
    for (const teil of ["object-src 'none'", "base-uri 'self'", "frame-ancestors 'self'", 'form-action']) expect(b).toContain(teil);

    // Die Seitenleiste jeder Seite bettet denselben Berater als Fenster ein (A-166): gleiche Richtlinie.
    // Außer /ki-berater, dem Fenster und dem Worker erweitert keine Regel die Richtlinie.
    const fenster = liste.find((r) => r.source === '/berater-fenster');
    expect(fenster && csp(fenster)).toBe(b);
    expect(liste.indexOf(fenster!)).toBeGreaterThan(allgemein);
    const erweitert = liste.filter((r) => csp(r).includes('wasm-unsafe-eval')).map((r) => r.source);
    expect(erweitert.filter((q) => !q.includes('turbopack-worker'))).toEqual(['/ki-berater', '/berater-fenster']);

    // Der Worker bekommt seine Richtlinie aus der Antwort auf sein Einstiegsskript: genau diese Regeln, nur dafür.
    // Geprüft mit dem Pfad-Matcher von Next selbst, an den echten Pfaden lokal und auf Vercel (Livegang 29).
    const worker = liste.filter((r) => r.source.includes('turbopack-worker'));
    expect(worker).toHaveLength(2);
    for (const r of worker) expect(csp(r)).toBe(b);
    const trifft = (pfad: string) => worker.some((r) => pathToRegexp(r.source, [], { strict: true, sensitive: false, delimiter: '/' }).test(pfad));
    expect(trifft('/_next/static/chunks/turbopack-worker-1hrsqshz0gfey.js')).toBe(true);
    expect(trifft('/_next/static/immutable/chunks/turbopack-worker-17xj571juv_5b.js')).toBe(true);
    for (const anderes of [
      '/_next/static/chunks/0kf38fa0bn0tb.js',
      '/_next/static/immutable/chunks/38quev3nqrvmd.js',
      '/_next/static/chunks/turbopack-worker-x.js.map',
      '/_next/static/chunks/unter/turbopack-worker-x.js',
      '/ki-berater/turbopack-worker-x.js',
    ]) {
      expect(trifft(anderes), anderes).toBe(false);
    }
  });

  /*
   * Turbopack startet jeden Worker über denselben Einstieg; die Regel oben gilt damit für jeden Worker aus dem Build.
   * Kommt einer hinzu, muss diese Entscheidung neu getroffen werden (eigene Richtlinie statt der des Beraters).
   * Neu getroffen für den Eingangsfilm (A-198): Er läuft nicht über Turbopack, sondern aus einer eigenen Datei, und
   * bekommt deshalb die strenge allgemeine Richtlinie: kein WebAssembly, keine fremden Hosts. Ebenso für die Filme an
   * der Hand (A-200): eigene Datei, dieselbe strenge Richtlinie.
   */
  it('kennt genau drei Worker in der Website: KI-Berater aus dem Build, Eingangsfilm und Filme an der Hand mit der strengen Richtlinie', async () => {
    const quellen = readdirSync(path.join(process.cwd(), 'src'), { recursive: true, encoding: 'utf8' })
      .filter((datei) => /\.(ts|tsx)$/.test(datei) && !/\.test\.tsx?$/.test(datei))
      .filter((datei) => /new (Shared)?Worker\(/.test(readFileSync(path.join(process.cwd(), 'src', datei), 'utf8')));
    expect(quellen.map((datei) => datei.split(path.sep).join('/')).sort()).toEqual(['components/berater/berater.tsx', 'lib/schau/spule.ts', 'lib/start/eingangsfilm.ts']);

    const { EINGANGSKRIPT } = await import('@/lib/start/eingangsfilm');
    const spule = readFileSync(path.join(process.cwd(), 'src/lib/schau/spule.ts'), 'utf8');
    const adressen = [EINGANGSKRIPT, spule].flatMap((text) => [...text.matchAll(/new Worker\(["']([^"']*)["']\)/g)].map((m) => m[1]));
    expect(adressen).toEqual(['/schau/eingang-1/film.js', '/schau/spule-1/spule.js']);
    expect((EINGANGSKRIPT + spule).match(/new Worker\(/g)).toHaveLength(2);

    const liste = await regeln();
    for (const film of adressen) {
      // Er bekommt genau eine Richtlinie, die allgemeine; keine Regel für den Berater greift bei ihm.
      const trifft = (source: string) => pathToRegexp(source, [], { strict: true, sensitive: false, delimiter: '/' }).test(film);
      const csp = liste.filter((r) => trifft(r.source)).flatMap((r) => r.headers.filter((h) => h.key === 'Content-Security-Policy').map((h) => ({ regel: r.source, wert: h.value })));
      expect(csp.map((r) => r.regel)).toEqual(['/(.*)']);
      expect(csp[0].wert).not.toMatch(/wasm-unsafe-eval|'unsafe-eval'|huggingface|githubusercontent/);

      // Die Datei selbst holt nur ihre Filme aus dem eigenen Ordner: kein nachgeladener Code, keine fremde Adresse.
      const quelle = readFileSync(path.join(process.cwd(), 'public', film), 'utf8');
      expect(quelle).not.toMatch(/importScripts|\bimport\b|\beval\(|new Function|WebAssembly|https?:|["'`]\/\//);
    }
  });

  it('nennt von Seiten mit Zugangsschlüssel nur die Domain, nie die Adresse mit dem Schlüssel (A-169, M-2112b)', async () => {
    const liste = await regeln();
    const trifft = (source: string, pfad: string) => pathToRegexp(source, [], { strict: true, sensitive: false, delimiter: '/' }).test(pfad);
    for (const adresse of ['/bestellung/abc', '/auftrag-bestaetigen/abc', '/autoschluessel/termin-buchen/abc', '/rechtliches/widerruf/erklaeren', '/konto', '/konto/anmelden', '/konto/vorgang/abc']) {
      const passend = liste.filter((r) => trifft(r.source, adresse));
      const letzte = passend.flatMap((r) => r.headers).filter((h) => h.key === 'Referrer-Policy').at(-1);
      expect(letzte?.value, adresse).toBe('strict-origin');
    }
    const start = liste.filter((r) => trifft(r.source, '/')).flatMap((r) => r.headers);
    expect(start.filter((h) => h.key === 'Referrer-Policy').at(-1)?.value).toBe('strict-origin-when-cross-origin');
  });

  it('hält das Kundenkonto aus Zwischenspeichern heraus (E-14)', async () => {
    const liste = await regeln();
    const trifft = (source: string, pfad: string) => pathToRegexp(source, [], { strict: true, sensitive: false, delimiter: '/' }).test(pfad);
    const kopf = (pfad: string, key: string) =>
      liste.filter((r) => trifft(r.source, pfad)).flatMap((r) => r.headers).filter((h) => h.key === key).at(-1)?.value;
    for (const adresse of ['/konto', '/konto/anmelden', '/konto/loeschen', '/konto/vorgang/abc']) {
      expect(kopf(adresse, 'Cache-Control'), adresse).toBe('private, no-store');
    }
    expect(kopf('/kontor', 'Cache-Control')).toBeUndefined();
  });
});

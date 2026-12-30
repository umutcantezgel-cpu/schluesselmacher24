import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { branchen } from '@/lib/branchen';

import settingsJson from '../../../content/settings.json';
import { getAbusMagtec, getCollection, getGuides, getRubriken, getServicePages, getTutorials, getVehicleMakes } from '@/lib/data';
import { kundenserviceFragen } from '@/lib/kundenservice/fragen';
import { NACHWEIS_ZITATE } from '@/lib/kundenservice/nachweise';
import { KUNDENSERVICE_SEITEN } from '@/lib/kundenservice/seiten';
import { lexikon } from '@/lib/portal/lexikon';
import { normen } from '@/lib/portal/normen';
import { PORTAL_BEREICHE } from '@/lib/portal/seiten';
import { onlineZahlarten } from '@/lib/rechtliches/zahlarten';
import type { Settings } from '@/lib/types';

import { gedaechtnis } from './gedaechtnis';
import { istInterneAdresse, KARTE_MAX } from './karten';
import { pruefen } from './pruefung';
import { seiteneinleitungen, seitenfragen } from './seitenfragen';
import { indexBauen, suchen } from './suche';
import {
  anleitungKarten,
  kundenserviceKarten,
  leistungKarten,
  lexikonKarten,
  markenKarten,
  normKarten,
  portalKarten,
  ratgeberKarten,
  rubrikKarten,
  seitenfragenKarten,
  seitenKarten,
  stuecke,
} from './wissen';
import { SEITEN_MIT_EINLEITUNG } from './seiten';
import { MAGTEC_TITEL, magtecFakten } from '@/lib/abus-magtec/fragen';

/* Berater (A-141): Stufe 3 aus allen Inhalten der Seite. Geprüft wird mit den echten Inhalten aus der
 * Datenschicht ohne Datenbank, also mit dem, was die Route /ki-berater/wissen ausliefert. */

const SETTINGS = settingsJson as unknown as Settings;
const [artikel, rubriken, leistungen, ratgeber, anleitungen, marken, fragen, seiten] = await Promise.all([
  getCollection('standardArticles'),
  getRubriken(),
  getServicePages(),
  getGuides(),
  getTutorials(),
  getVehicleMakes(),
  seitenfragen(),
  seiteneinleitungen(),
]);
const ZAHLARTEN = onlineZahlarten();
const KARTEN = gedaechtnis({
  settings: SETTINGS,
  artikel,
  rubriken,
  leistungen,
  ratgeber,
  anleitungen,
  marken,
  zahlarten: ZAHLARTEN,
  seitenfragen: fragen,
  seiten,
});

/** Kennung ohne „#n“ eines geteilten Textes. */
const grund = (id: string) => id.replace(/#\d+$/, '');

describe('Stücke langer Texte', () => {
  it('teilt an Satzgrenzen, hält die Grenze und verliert kein Wort', () => {
    const satz = 'Der Zylinder wird von der Stulpschraube bis zur Außenkante gemessen. ';
    const text = satz.repeat(40).trim();
    const teile = stuecke(text, 300);
    expect(teile.length).toBeGreaterThan(1);
    for (const teil of teile) expect(teil.length).toBeLessThanOrEqual(300);
    expect(teile.join(' ').replace(/\s+/g, ' ')).toBe(text.replace(/\s+/g, ' '));
  });

  it('teilt einen überlangen Satz am letzten Leerzeichen', () => {
    const wort = 'Schließzylinder ';
    const text = wort.repeat(80).trim();
    const teile = stuecke(text, 200);
    for (const teil of teile) {
      expect(teil.length).toBeLessThanOrEqual(200);
      expect(teil.startsWith(' ') || teil.endsWith(' ')).toBe(false);
    }
    expect(teile.join(' ')).toBe(text);
  });
});

describe('Wissen aller Seiten im Gedächtnis (A-141)', () => {
  it('jeder Lexikonbegriff, jede Norm, jede häufige Frage und jede Kundenservice-Seite hat eine Karte', () => {
    const ids = new Set(KARTEN.map((k) => grund(k.id)));
    for (const eintrag of lexikon()) expect(ids.has(`daten/lexikon-${eintrag.id}`), eintrag.id).toBe(true);
    for (const eintrag of normen()) expect(ids.has(`daten/norm-${eintrag.id}`), eintrag.id).toBe(true);
    const fragen = kundenserviceFragen(SETTINGS, { zahlarten: ZAHLARTEN }).flatMap((g) => g.fragen);
    expect(fragen.length).toBeGreaterThan(20);
    for (const frage of fragen) expect(ids.has(`daten/frage-${frage.id}`), frage.id).toBe(true);
    for (const seite of KUNDENSERVICE_SEITEN) expect(ids.has(`daten/kundenservice-${seite.slug}`), seite.slug).toBe(true);
    for (const bereich of PORTAL_BEREICHE) expect(ids.has(`daten/portal-${bereich.id}`), bereich.id).toBe(true);
    for (const b of branchen()) {
      expect(ids.has(`daten/branche-${b.slug}`), b.slug).toBe(true);
      b.fragen.forEach((_, i) => expect(ids.has(`daten/branche-${b.slug}-frage-${i + 1}`), b.slug).toBe(true));
    }
    // Zwei Einträge der Fluchttür-Elektrik sind entfallen (REQ-53, 126 → 124).
    expect(lexikon().length).toBe(124);
    expect(normen().length).toBe(18);
  });

  it('jede live geschaltete Rubrik, jede aktive Leistung, jeder Ratgeber, jede Anleitung und jede Marke mit Modellen ist da', () => {
    const ids = new Set(KARTEN.map((k) => grund(k.id)));
    for (const r of rubriken.filter((r) => r.status === 'live')) expect(ids.has(`daten/rubrik-${r.id}`), r.id).toBe(true);
    for (const s of leistungen) expect(ids.has(`daten/leistung-${s.area}-${s.slug}`), s.slug).toBe(true);
    for (const g of ratgeber) expect(ids.has(`daten/ratgeber-${g.slug}`), g.slug).toBe(true);
    for (const t of anleitungen) expect(ids.has(`daten/anleitung-${t.slug}`), t.slug).toBe(true);
    for (const m of marken.filter((m) => m.models.length > 0)) expect(ids.has(`daten/marke-${m.slug}`), m.slug).toBe(true);
    expect(rubriken.some((r) => r.status === 'live')).toBe(true);
    expect(ratgeber.length).toBeGreaterThan(0);
    expect(anleitungen.length).toBeGreaterThan(0);
  });

  it('Kennungen sind eindeutig, Adressen intern, Texte kurz genug, ohne fremde Adressen und ohne offene Platzhalter', () => {
    const ids = KARTEN.map((k) => k.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const k of KARTEN) {
      expect(istInterneAdresse(k.link), k.id).toBe(true);
      expect(k.text.length, k.id).toBeLessThanOrEqual(KARTE_MAX);
      expect(k.text.trim().length, k.id).toBeGreaterThan(0);
      expect(k.text, k.id).not.toMatch(/https?:\/\/|www\./i);
      expect(k.text, k.id).not.toMatch(/\{[a-zA-Z]+\}|undefined|null|NaN/);
      expect(k.titel, k.id).not.toMatch(/undefined|null/);
    }
  });

  it('Rubriken nennen den verlangten Nachweis (R13) und den Ablauf mit den Werten der Einstellungen', () => {
    const karten = rubrikKarten(rubriken, SETTINGS);
    for (const rubrik of rubriken.filter((r) => r.status === 'live' && r.nachweis !== 'keiner')) {
      const text = karten.filter((k) => grund(k.id) === `daten/rubrik-${rubrik.id}`).map((k) => k.text).join('\n');
      expect(text, rubrik.id).toMatch(/Nachweis: /);
    }
    // Auch Wege ohne Nachweis beim Bestellen nennen den Satz aus dem Nachweiskasten ihrer Seite, wortgleich (R1, R13).
    const mitZitat = rubriken.filter((r) => r.status === 'live' && Object.values(NACHWEIS_ZITATE).some((z) => z.href === r.ziel));
    expect(mitZitat.map((r) => r.id)).toEqual(expect.arrayContaining(['sperrschliessung', 'schluesseldienst-vor-ort']));
    for (const rubrik of mitZitat) {
      const zitat = Object.values(NACHWEIS_ZITATE).find((z) => z.href === rubrik.ziel)!;
      const text = karten.filter((k) => grund(k.id) === `daten/rubrik-${rubrik.id}`).map((k) => k.text).join(' ');
      expect(text.replace(/\s+/g, ' '), rubrik.id).toContain(`Berechtigungsnachweis: ${zitat.satz}`);
    }
    for (const k of karten) expect(k.text, k.id).not.toMatch(/\{\w+\}/);
  });

  it('jede häufige Frage der Wegseiten hat eine Karte mit Verweis auf den Fragenteil der Seite', () => {
    expect(fragen.map((f) => f.route)).toEqual(['autoschluessel', 'gleichschliessende-zylinder', 'schliessanlagen', 'service-und-termin', 'abus-magtec']);
    const karten = seitenfragenKarten(fragen);
    for (const seite of fragen) {
      const quelle = readFileSync(path.join(process.cwd(), 'src/app/(site)', seite.route, 'page.tsx'), 'utf8');
      expect(quelle, seite.route).toContain(`id="${seite.anker}"`);
      for (const f of seite.fragen) {
        const karte = karten.find((k) => k.titel === f.question);
        expect(karte, f.question).toBeDefined();
        expect(karte!.link).toBe(`/${seite.route}#${seite.anker}`);
      }
    }
    expect(karten.length).toBeGreaterThanOrEqual(36);
    // Schließanlagen: Wer Nachschlüssel bestellen darf, steht als eigene Karte im Wissen (R13).
    const nachschluessel = KARTEN.find((k) => k.titel === 'Wer darf Nachschlüssel bestellen?');
    expect(nachschluessel?.text).toMatch(/Sicherungskarte/);
  });

  it('Einleitungen nur von Seiten, die sie sichtbar zeigen; je Seite eine Karte, keine Partner-Seite (R1)', () => {
    for (const { route, felder, vorlage } of SEITEN_MIT_EINLEITUNG) {
      expect(route.startsWith('partner-werden'), route).toBe(false);
      const quelle = readFileSync(path.join(process.cwd(), 'src/app/(site)', route, 'page.tsx'), 'utf8');
      if (vorlage) {
        expect(quelle, route).toContain('content={page}');
        continue;
      }
      expect(quelle, route).toMatch(/page\?\.headline/);
      for (const feld of felder) expect(quelle, `${route}: ${feld}`).toMatch(new RegExp(`page\\??\\.${feld}`));
    }
    const karten = seitenKarten(seiten);
    expect(seiten.length).toBe(SEITEN_MIT_EINLEITUNG.length + 1);
    for (const seite of seiten) {
      const zuSeite = karten.filter((k) => k.link === `/${seite.route}`);
      expect(zuSeite.length, seite.route).toBeGreaterThan(0);
      for (const text of seite.texte) expect(zuSeite.map((k) => k.text).join(' ').replace(/\s+/g, ' '), seite.route).toContain(text.replace(/\s+/g, ' ').trim().slice(0, 40));
    }
  });

  it('ABUS Magtec heißt im Gedächtnis wie auf der Seite und im Vorschaubild (REQ-22, R1)', async () => {
    expect(seiten.find((s) => s.route === 'abus-magtec')?.titel).toBe(MAGTEC_TITEL);
    expect(MAGTEC_TITEL).toBe('ABUS Magtec 1500 und 2500: Einzelschließung oder Sperrschließung');
    const { alt } = await import('@/app/(site)/abus-magtec/opengraph-image');
    expect(alt).toBe(`SCHLÜSSELMACHER24 · ${MAGTEC_TITEL}`);
  });

  it('ABUS Magtec: Eckdaten mit dem Preis der Seite, gefunden über die Preisfrage', async () => {
    const fakten = magtecFakten(await getAbusMagtec());
    const zylinder = fakten.find((f) => f.label === 'Zylinder')!;
    // Leerzeichen vereinheitlicht: Der Betrag enthält ein geschütztes Leerzeichen, die Karte ein normales.
    const eben = (t: string) => t.replace(/\s+/g, ' ');
    const karte = KARTEN.find((k) => k.link === '/abus-magtec' && eben(k.text).includes(eben(`Zylinder: ${zylinder.value}`)));
    expect(karte, zylinder.value).toBeDefined();
    const treffer = suchen(indexBauen(KARTEN), 'Was kostet der ABUS Magtec?', 3).map((t) => t.karte.link);
    expect(treffer.some((link) => link.startsWith('/abus-magtec')), treffer.join(', ')).toBe(true);
  });

  it('jeder Anker zeigt auf eine Stelle, die die Seite auch setzt', () => {
    const lexikonIds = new Set(lexikon().map((e) => `begriff-${e.id}`));
    const normIds = new Set(normen().map((e) => `norm-${e.id}`));
    const fragenIds = new Set(kundenserviceFragen(SETTINGS, { zahlarten: ZAHLARTEN }).flatMap((g) => g.fragen.map((f) => `frage-${f.id}`)));
    for (const k of lexikonKarten()) expect(lexikonIds.has(k.link.split('#')[1]), k.id).toBe(true);
    for (const k of normKarten()) expect(normIds.has(k.link.split('#')[1]), k.id).toBe(true);
    for (const k of kundenserviceKarten(SETTINGS, { zahlarten: ZAHLARTEN }).filter((k) => k.link.includes('#'))) {
      expect(fragenIds.has(k.link.split('#')[1]), k.id).toBe(true);
    }
  });

  it('Marken nennen nur Modelle und Baujahre der Markenseite, keine Beträge', () => {
    for (const k of markenKarten(marken)) {
      expect(k.text).not.toMatch(/\d+,\d{2}|€/);
      expect(k.text).toContain('Baujahr');
    }
  });

  it('Leistungen, Ratgeber und Anleitungen verweisen auf ihre eigene Seite', () => {
    for (const k of leistungKarten(leistungen)) expect(k.link).toMatch(/^\/(tuer-und-schliesstechnik|sicherheitstechnik)\/[a-z0-9-]+$/);
    for (const k of ratgeberKarten(ratgeber)) expect(k.link).toMatch(/^\/ratgeber\/[a-z0-9-]+$/);
    for (const k of anleitungKarten(anleitungen)) expect(k.link).toMatch(/^\/tutorials\/[a-z0-9-]+$/);
    const portalZiele = new Set(['/informationsportal', ...PORTAL_BEREICHE.map((b) => b.href)]);
    for (const k of portalKarten()) expect(portalZiele.has(k.link), k.id).toBe(true);
  });

  it('Partner kommen im Gedächtnis nicht vor (kein Partner-Anschein)', () => {
    for (const k of KARTEN) expect(`${k.titel}\n${k.text}`, k.id).not.toMatch(/\bpartner|vertragshändler|öffnungszeit|ladenlokal/i);
  });
});

describe('Fragen aus allen Bereichen finden ihre Seite (A-141)', () => {
  const index = indexBauen(KARTEN);
  const dreiLinks = (frage: string) => suchen(index, frage).map((t) => t.karte.link);

  it.each([
    ['Was ist ein Panikschloss nach DIN EN 1125?', /\/informationsportal\/normen#norm-|\/informationsportal\/lexikon#begriff-panik/],
    ['Was bedeutet Sicherungskarte?', /\/informationsportal\/lexikon#begriff-sicherungskarte|sicherungskarte/],
    ['Welche Zahlungsarten gibt es?', /\/kundenservice\/(zahlung|haeufige-fragen#frage-)/],
    ['Kann ich bestellte Ware zurückgeben?', /\/kundenservice\/(widerruf-und-ruecksendung|haeufige-fragen#frage-)/],
    ['Welche Unterlagen brauche ich für einen Autoschlüssel?', /autoschluessel|berechtigungsnachweis|haeufige-fragen#frage-/],
    ['Gibt es Autoschlüssel für den VW Golf?', /\/autoschluessel\/marken\/vw|\/autoschluessel/],
    ['Wer darf Nachschlüssel für eine Schließanlage bestellen?', /\/schliessanlagen|sicherungskarte|berechtigungsnachweis/],
    ['Welche Vorschriften gelten für Türen im Pflegeheim?', /\/branchen\/pflegeheime/],
    ['Wie müssen Betäubungsmittel in der Arztpraxis gesichert sein?', /\/branchen\/(praxen-und-apotheken|pflegeheime|kliniken)/],
    ['Was kosten Versand und Porto?', /\/kundenservice\/bestellung-und-lieferung|\/kundenservice\/haeufige-fragen#frage-/],
  ])('%s', (frage, ziel) => {
    const links = dreiLinks(frage);
    expect(links.some((link) => ziel.test(link)), `${frage}: ${links.join(', ')}`).toBe(true);
  });

  it('die Prüfung hält einen Satz aus einer Lexikonkarte und streicht eine erfundene Zahl dazu', () => {
    const karte = KARTEN.find((k) => k.id.startsWith('daten/lexikon-'))!;
    const ersterSatz = karte.text.split('\n').find((zeile) => zeile.length > 20)!.split(/(?<=\.)\s/)[0];
    expect(pruefen(`${ersterSatz} [1]`, [karte.text]).entfernt).toEqual([]);
    expect(pruefen('Das kostet 123,45 € [1].', [karte.text]).text).toBe('');
  });

  it('kein Preis aus Zufallsziffern des ganzen Wissens (A-141, Gegenprüfung)', () => {
    const alle = KARTEN.map((k) => `${k.titel}\n${k.text}`);
    expect(pruefen('Der BKS PZ88 in 31/40 kostet 3 Euro.', alle).entfernt).toHaveLength(1);
    expect(pruefen('Ein Schlüssel nach Code kostet 2 €.', alle).entfernt).toHaveLength(1);
  });
});

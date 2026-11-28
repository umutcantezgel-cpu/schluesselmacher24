import fs from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import seiten from '../../content/seo.json';

import { rubriken } from './data/defaults/rubriken';
import { NAV_AREAS } from './navigation';
import { hubKacheln, RUBRIK_ICONS, RUBRIK_UPLOADS, rubrikenNachGruppe, sortiereRubriken } from './rubriken';
import type { Rubrik } from './types';

const ALLE = rubriken();
const JSON_INHALT = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'content', 'rubriken.json'), 'utf8')) as Rubrik[];

/**
 * Die 14 Hauptzugänge des Inhabers in seiner Reihenfolge (Arbeitsanweisung vom 11.11.2026, FA-03, A-052).
 * „Schlüssel einschicken“ steht im Zugang „Schlüssel nach Vorlage oder einschicken“, das Gehäuse wird
 * Shop-Kategorie (FA-SHOP-02); beide Seiten bleiben, nur ohne Kachel.
 */
const FA03 = [
  'autoschluessel',
  'motorradschluessel',
  'roller-und-kleinstfahrzeuge',
  'e-scooter',
  'seniorenmobile',
  'fahrradschluessel',
  'schluessel-nach-vorlage',
  'schluessel-nach-code',
  'sperrschliessung',
  'schliessanlage',
  'elektronische-schliesssysteme',
  'sicherheitstechnik',
  'schluesseldienst-vor-ort',
  'beratung',
];

/**
 * Die 15. Kachel „Onlineshop“ (Wunsch der Inhaberin vom 28.11.2026, B28-SHOP-01): Platz 7, nach „Fahrradschlüssel“
 * und vor „Schlüssel nach Vorlage oder einschicken“. Die 14 Hauptzugänge behalten Namen, Reihenfolge und Zahl.
 */
const HUB = [...FA03.slice(0, 6), 'onlineshop', ...FA03.slice(6)];

/** Seite unter einer Adresse: page.tsx im Ordner der Adresse (Routengruppe „(site)“). */
function seiteVorhanden(ziel: string): boolean {
  return fs.existsSync(path.join(process.cwd(), 'src', 'app', '(site)', ...ziel.split('/').filter(Boolean), 'page.tsx'));
}

function texte(r: Rubrik): string[] {
  return [r.name, r.laienname, r.zusatz ?? '', r.erklaerung, ...r.ablauf.flatMap((s) => [s.titel, s.text])];
}

describe('Rubriken-Modell (G-03, G-11, KERN K-014)', () => {
  it('content/rubriken.json entspricht dem Startinhalt', () => {
    expect(JSON_INHALT).toEqual(ALLE);
  });

  it('der Hub führt die 14 Hauptzugänge des Inhabers in Zehnerschritten und den Onlineshop an Platz 7', () => {
    const hub = sortiereRubriken(ALLE).filter((r) => r.imHub);
    expect(hub).toHaveLength(15);
    expect(hub.map((r) => r.id)).toEqual(HUB);
    // Die 14 behalten ihre Reihenfolge in Zehnerschritten; der Onlineshop liegt mit 65 dazwischen.
    expect(hub.filter((r) => r.id !== 'onlineshop').map((r) => r.reihenfolge)).toEqual(FA03.map((_, i) => (i + 1) * 10));
    expect(hub.find((r) => r.id === 'onlineshop')?.reihenfolge).toBe(65);
    expect(hubKacheln(JSON_INHALT).map((r) => r.id)).toEqual(HUB);
  });

  it('die Kachel „Onlineshop“ führt in den Shop und verspricht nichts, was es nicht gibt (B28-SHOP-01)', () => {
    const shop = ALLE.find((r) => r.id === 'onlineshop')!;
    expect(shop).toMatchObject({
      name: 'Onlineshop',
      laienname: 'Onlineshop',
      ziel: '/shop',
      icon: 'warenkorb',
      abschluss: 'kasse',
      status: 'live',
      imHub: true,
      navigation: 'mehr',
    });
    // Ehrlich: direkt bestellen nur mit Preis, sonst Anfrage; kein Notdienst, keine Lieferzusage.
    expect(shop.erklaerung).toMatch(/fragen Sie bei uns an/);
    for (const t of texte(shop)) expect(t).not.toMatch(/notdienst|24 ?stunden|rund um die uhr|sofort|gratis|kostenlos/i);
    expect(JSON_INHALT.find((r) => r.id === 'onlineshop')).toEqual(shop);
  });

  it('jede Kachel führt auf eine Seite, die es gibt (keine Sackgasse)', () => {
    for (const r of hubKacheln(ALLE)) expect(seiteVorhanden(r.ziel), `${r.id}: ${r.ziel}`).toBe(true);
    // Die Seiten ohne Kachel bleiben erreichbar.
    for (const id of ['autoschluessel-gehaeuse', 'schluessel-einschicken']) {
      const r = ALLE.find((x) => x.id === id)!;
      expect(r.imHub, id).toBe(false);
      expect(r.status, id).toBe('live');
      expect(seiteVorhanden(r.ziel), r.ziel).toBe(true);
    }
  });

  it('jede Rubrik mit Status „live“ führt auf eine Seite, die es gibt, in Daten und Rückfall (FA-05-04)', () => {
    // Nicht nur Kacheln: Navigation und Fußzeile zeigen jede Rubrik, die live ist (rubriken.ts, navigation.ts).
    // Wer eine Rubrik im Admin freischaltet, deren Seite fehlt, erzeugt einen toten Verweis; der Test fängt
    // das für die ausgelieferten Daten ab.
    for (const quelle of [ALLE, JSON_INHALT]) {
      const live = quelle.filter((r) => r.status === 'live');
      expect(live.length).toBeGreaterThan(0);
      for (const r of live) expect(seiteVorhanden(r.ziel.split(/[?#]/)[0]), `${r.id}: ${r.ziel}`).toBe(true);
    }
    // „Transponder-Kopie“ bleibt später, ihre Seite gibt es noch nicht (Freigabe des Inhabers offen).
    const transponder = ALLE.find((r) => r.id === 'transponder-kopie');
    expect(transponder?.status).toBe('spaeter');
    expect(seiteVorhanden(transponder!.ziel)).toBe(false);
  });

  it('trägt die Namen des Inhabers; die Kachelnamen für das Telefon sind kurz und stecken im vollen Namen', () => {
    const name = new Map(ALLE.map((r) => [r.id, r.name]));
    expect(name.get('roller-und-kleinstfahrzeuge')).toBe('Roller und Kleinstfahrzeuge');
    expect(name.get('e-scooter')).toBe('E-Scooter und ähnliche Elektrofahrzeuge');
    expect(name.get('seniorenmobile')).toBe('Seniorenmobile und vergleichbare Fahrzeuge');
    expect(name.get('fahrradschluessel')).toBe('Fahrradschlüssel');
    expect(name.get('sperrschliessung')).toBe('Sperrschließungen und gleichschließende Zylinder');
    expect(name.get('elektronische-schliesssysteme')).toBe('Elektronische Zutrittslösungen');
    expect(name.get('schluesseldienst-vor-ort')).toBe('Service vor Ort nach Termin');
    expect(name.get('beratung')).toBe('Allgemeine Anfrage');
    expect(ALLE.find((r) => r.id === 'beratung')?.zusatz).toBe('für Sonderfälle');
    for (const r of hubKacheln(ALLE)) {
      // Kurz genug für zwei Zeilen auf dem Telefon: höchstens drei Wörter und 24 Zeichen (FA-SOFORT-05).
      expect(r.laienname.split(/\s+/).length, r.id).toBeLessThanOrEqual(3);
      expect(r.laienname.length, r.id).toBeLessThanOrEqual(24);
      expect(r.name.toLowerCase(), r.id).toContain(r.laienname.toLowerCase());
    }
  });

  it('verspricht mit „Service vor Ort nach Termin“ keinen Notdienst (R9)', () => {
    const vorOrt = ALLE.find((r) => r.id === 'schluesseldienst-vor-ort')!;
    for (const t of texte(vorOrt)) expect(t).not.toMatch(/notdienst|24 ?stunden|rund um die uhr|sofort/i);
    expect(vorOrt.ziel).toBe('/service-und-termin/vor-ort');
    expect(ALLE.find((r) => r.id === 'elektronische-schliesssysteme')?.ziel).toBe('/elektronische-zutrittsloesungen');
  });

  it('die allgemeine Anfrage führt in die Beratung mit Rückruf, die ohne Vorwissen eine freie Anfrage annimmt', () => {
    expect(ALLE.find((r) => r.id === 'beratung')?.ziel).toBe('/beratung');
  });

  it('Kennungen sind eindeutig und Reihenfolgen steigen', () => {
    const ids = ALLE.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    const reihen = ALLE.map((r) => r.reihenfolge);
    expect(new Set(reihen).size).toBe(reihen.length);
  });

  it('jedes Symbol und jeder Upload stammt aus den Wertelisten', () => {
    for (const r of ALLE) {
      expect(RUBRIK_ICONS).toContain(r.icon);
      for (const s of r.ablauf) expect(RUBRIK_ICONS).toContain(s.icon);
      for (const u of r.pflichtUploads) expect(RUBRIK_UPLOADS).toContain(u);
    }
  });

  it('jedes Ziel ist eine Adresse der Seite', () => {
    for (const r of ALLE) expect(r.ziel).toMatch(/^\/[a-z0-9\-/]*$/);
  });

  it('jede Rubrik hat zwei bis sechs Ablaufschritte (G-10)', () => {
    for (const r of ALLE) {
      expect(r.ablauf.length).toBeGreaterThanOrEqual(2);
      expect(r.ablauf.length).toBeLessThanOrEqual(6);
    }
  });

  it('Kachelnamen bleiben kurz', () => {
    for (const r of ALLE) {
      expect(r.laienname.length).toBeLessThanOrEqual(40);
      expect((r.zusatz ?? '').length).toBeLessThanOrEqual(48);
      expect(r.erklaerung.length).toBeLessThanOrEqual(140);
    }
  });

  it('Texte ohne Gedankenstriche, Ausrufezeichen und Fragezeichen (G-48)', () => {
    for (const r of ALLE) {
      for (const t of texte(r)) {
        expect(t, `${r.id}: ${t}`).not.toMatch(/[–—!?]|\s-\s/);
      }
    }
  });

  it('Sperrschließung und Schließanlage tragen ihre Laienerklärung (G-09)', () => {
    const nach = new Map(ALLE.map((r) => [r.id, r]));
    expect(nach.get('sperrschliessung')?.zusatz).toBe('ein Schlüssel für alle Türen');
    expect(nach.get('schliessanlage')?.zusatz).toBeTruthy();
  });

  it('Wege, an deren Ende ein Fahrzeugschlüssel entsteht, verlangen den Fahrzeugschein oder den Ersatznachweis (R13)', () => {
    for (const id of ['e-scooter', 'seniorenmobile', 'fahrradschluessel']) {
      const r = ALLE.find((x) => x.id === id);
      expect(r?.nachweis, id).toBe('ersatznachweis');
      expect(r?.pflichtUploads, id).toEqual(['dokument', 'schluesselfoto']);
    }
    // Roller: Fahrzeugschein, bei Versicherungskennzeichen der Ersatznachweis; das sagt der Ablauf.
    const roller = ALLE.find((x) => x.id === 'roller-und-kleinstfahrzeuge')!;
    expect(roller.nachweis).toBe('fahrzeugschein');
    expect(roller.ablauf.some((s) => /Versicherungskennzeichen[^.]*Ersatznachweis/.test(s.text))).toBe(true);
    expect(ALLE.find((x) => x.id === 'motorradschluessel')?.erklaerung).toContain('Fahrzeugschein und drei Fotos Ihres Schlüssels');
    for (const id of ['autoschluessel', 'motorradschluessel', 'autoschluessel-gehaeuse', 'transponder-kopie']) {
      const r = ALLE.find((x) => x.id === id);
      expect(r?.nachweis, id).toBe('fahrzeugschein');
      expect(r?.pflichtUploads, id).toContain('fahrzeugschein');
    }
    for (const id of ['schluessel-nach-code', 'schluessel-nach-vorlage', 'schluessel-einschicken']) {
      expect(ALLE.find((x) => x.id === id)?.nachweis, id).toBe('sicherungskarte');
    }
  });

  it('hubKacheln zeigt nur live geschaltete Hub-Rubriken in Reihenfolge', () => {
    const kacheln = hubKacheln(ALLE);
    expect(kacheln.every((r) => r.status === 'live' && r.imHub)).toBe(true);
    expect(kacheln.map((r) => r.id)).toEqual(HUB.filter((id) => ALLE.find((r) => r.id === id)?.status === 'live'));
  });

  it('rubrikenNachGruppe folgt der Navigation aus G-08', () => {
    const gruppen = rubrikenNachGruppe(ALLE);
    expect(gruppen.map((g) => g.label)).toEqual(['Autoschlüssel', 'Schlüssel nach Code', 'Sperrschließungen', 'Schließanlagen', 'Mehr']);
    expect(gruppen[0].rubriken.map((r) => r.id)).toContain('autoschluessel');
    expect(gruppen.flatMap((g) => g.rubriken).every((r) => r.status === 'live')).toBe(true);
  });

  it('die Leistung „Schlüssel nach Foto“ gibt es nicht mehr, der Weg heißt „Schlüssel nach Vorlage“ (FA-03, A-046)', () => {
    const nachFoto = /nach[- ]foto|Foto prüfen lassen/i;
    for (const quelle of [ALLE, JSON_INHALT]) {
      for (const r of quelle) for (const t of texte(r)) expect(t, `${r.id}: ${t}`).not.toMatch(nachFoto);
    }
    expect(JSON.stringify(NAV_AREAS)).not.toMatch(nachFoto);
    expect(JSON.stringify(seiten)).not.toMatch(nachFoto);

    // Seit FA-SOFORT-05 trägt der Zugang den Namen des Inhabers; der kurze Kachelname nennt beide Wege.
    const vorlage = ALLE.find((r) => r.id === 'schluessel-nach-vorlage')!;
    expect(vorlage.name).toBe('Schlüssel nach Vorlage oder einschicken');
    expect(vorlage.laienname).toBe('Vorlage oder einschicken');
    expect(NAV_AREAS.find((a) => a.key === 'schluessel-nach-vorlage')?.label).toBe('Schlüssel nach Vorlage');
  });

  it('im Hub steht genau eine Kachel für den Weg nach Vorlage (FA-03)', () => {
    const kacheln = hubKacheln(ALLE).filter((r) => r.bereich === 'schluessel-nach-vorlage');
    expect(kacheln.map((r) => r.id)).toEqual(['schluessel-nach-vorlage']);
    expect(hubKacheln(JSON_INHALT).filter((r) => r.bereich === 'schluessel-nach-vorlage')).toHaveLength(1);
  });
});

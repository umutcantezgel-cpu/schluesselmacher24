import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { erreichbarkeit, erreichbarkeitSatz } from '@/lib/erreichbarkeit';
import { formatCents } from '@/lib/format';
import { ablaufWerte, versandklassenText } from '@/lib/kundenservice/ablauf';
import { alleFragen, kundenserviceFragen } from '@/lib/kundenservice/fragen';
import { NACHWEIS_ZITATE, ersatzKlassen, nachweisGruppen } from '@/lib/kundenservice/nachweise';
import {
  agbAuszug,
  datenschutzAuszug,
  eingebauteAgb,
  widerrufAusnahmen,
  widerrufFolgenWaren,
} from '@/lib/kundenservice/rechtsauszug';
import {
  KUNDENSERVICE_BESCHREIBUNG,
  KUNDENSERVICE_PFAD,
  KUNDENSERVICE_SEITEN,
  kundenservicePfad,
  kundenserviceSeite,
} from '@/lib/kundenservice/seiten';
import { echteEinstellungen } from '@/lib/rechtliches/test-hilfen';
import { RUBRIK_NACHWEISE } from '@/lib/rubriken';
import type { Rubrik, Settings } from '@/lib/types';

const WURZEL = path.resolve(__dirname, '../../..');
const SEITEN_ORDNER = path.join(WURZEL, 'src/app/(site)/kundenservice');

const rubriken = JSON.parse(readFileSync(path.join(WURZEL, 'content/rubriken.json'), 'utf8')) as Rubrik[];

/** Einstellungen mit eigener Fassung eines Rechtstexts im Backend (erfundener Text). */
function mitEigenerFassung(feld: 'terms' | 'withdrawal' | 'privacy'): Settings {
  const settings = echteEinstellungen();
  return { ...settings, legalTexts: { ...(settings.legalTexts ?? {}), [feld]: 'Eigene Fassung des Inhabers (Test).' } } as Settings;
}

/** Quelltext ohne JSX-Zeilenumbrüche: Leerraum zusammengefasst, `{' '}` als Leerzeichen. */
function alsFliesstext(quelle: string): string {
  return quelle.replace(/\{'\s*'\}/g, ' ').replace(/\s+/g, ' ');
}

describe('Kundenservice: Seitenliste', () => {
  it('hat eindeutige Slugs, Titel und Beschreibungen in Suchmaschinenlänge', () => {
    const slugs = KUNDENSERVICE_SEITEN.map((seite) => seite.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(new Set(KUNDENSERVICE_SEITEN.map((seite) => seite.titel)).size).toBe(slugs.length);
    for (const seite of KUNDENSERVICE_SEITEN) {
      expect(seite.slug, seite.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(seite.beschreibung.length, seite.slug).toBeGreaterThanOrEqual(70);
      expect(seite.beschreibung.length, seite.slug).toBeLessThanOrEqual(160);
      expect(seite.kurz.length, seite.slug).toBeGreaterThan(0);
    }
    expect(KUNDENSERVICE_BESCHREIBUNG.length).toBeLessThanOrEqual(160);
  });

  it('hat für jeden Eintrag genau eine Seite und keine Seite ohne Eintrag', () => {
    const ordner = readdirSync(SEITEN_ORDNER).filter((name) => statSync(path.join(SEITEN_ORDNER, name)).isDirectory());
    expect([...ordner].sort()).toEqual(KUNDENSERVICE_SEITEN.map((seite) => seite.slug).sort());
    for (const { slug } of KUNDENSERVICE_SEITEN) {
      const quelle = readFileSync(path.join(SEITEN_ORDNER, slug, 'page.tsx'), 'utf8');
      expect(quelle, slug).toContain(`kundenserviceSeite('${slug}')`);
      expect(quelle, slug).toContain(`canonical: '${KUNDENSERVICE_PFAD}/${slug}'`);
    }
    expect(readFileSync(path.join(SEITEN_ORDNER, 'page.tsx'), 'utf8')).toContain(`canonical: '${KUNDENSERVICE_PFAD}'`);
  });

  it('bildet Pfade und meldet unbekannte Slugs als Programmierfehler', () => {
    expect(kundenservicePfad('zahlung')).toBe('/kundenservice/zahlung');
    expect(kundenserviceSeite('zahlung').titel).toBe('Zahlung und Anzahlung');
    expect(() => kundenserviceSeite('gibt-es-nicht')).toThrow('Unbekannte Kundenservice-Seite');
  });

  it('zeigt keine Strukturdaten für Fragen (R8)', () => {
    for (const datei of ['page.tsx', ...KUNDENSERVICE_SEITEN.map((seite) => `${seite.slug}/page.tsx`)]) {
      const quelle = readFileSync(path.join(SEITEN_ORDNER, datei), 'utf8');
      expect(quelle, datei).not.toMatch(/FAQPage|faq=\{|faq:/);
    }
  });
});

describe('Kundenservice: Nachweise', () => {
  it('zitiert die Nachweissätze der Wegseiten wortgleich (kein Auseinanderlaufen)', () => {
    for (const [name, zitat] of Object.entries(NACHWEIS_ZITATE)) {
      expect(zitat.datei, name).toBe(`src/app/(site)${zitat.href}/page.tsx`);
      const quelle = alsFliesstext(readFileSync(path.join(WURZEL, zitat.datei), 'utf8'));
      expect(quelle, name).toContain(zitat.satz);
    }
  });

  it('ordnet jede Rubrik, die live ist, genau einer Nachweisgruppe zu', () => {
    const gruppen = nachweisGruppen(rubriken);
    const live = rubriken.filter((rubrik) => rubrik.status === 'live');
    const zugeordnet = gruppen.flatMap((gruppe) => gruppe.wege.map((weg) => weg.id));
    expect([...zugeordnet].sort()).toEqual(live.map((rubrik) => rubrik.id).sort());
    for (const gruppe of gruppen) {
      expect(gruppe.wege.length, gruppe.nachweis).toBeGreaterThan(0);
      expect(gruppe.label).toBe(RUBRIK_NACHWEISE.find((eintrag) => eintrag.value === gruppe.nachweis)?.label);
    }
    // Eine Rubrik, die nicht live ist, erscheint nicht.
    const spaeter = rubriken.find((rubrik) => rubrik.status !== 'live');
    if (spaeter) expect(zugeordnet).not.toContain(spaeter.id);
  });

  it('nennt die Ersatznachweise je Fahrzeugklasse mit Titel und Erklärung', () => {
    const klassen = ersatzKlassen();
    expect(klassen.length).toBeGreaterThan(0);
    for (const klasse of klassen) {
      expect(klasse.nachweise.length, klasse.kennung).toBeGreaterThan(0);
      for (const nachweis of klasse.nachweise) {
        expect(nachweis.titel.length, klasse.kennung).toBeGreaterThan(0);
        expect(nachweis.satz.length, klasse.kennung).toBeGreaterThan(0);
      }
    }
  });
});

describe('Kundenservice: Rechtsauszüge', () => {
  it('zitiert die eingebauten AGB in der verlangten Reihenfolge', () => {
    const auszug = agbAuszug(echteEinstellungen(), ['lieferung', 'vertragsschluss-shop', 'anfertigung']);
    expect(auszug?.map((abschnitt) => abschnitt.id)).toEqual(['lieferung', 'vertragsschluss-shop', 'anfertigung']);
  });

  it('zitiert nichts, wenn der Inhaber eine eigene Fassung hinterlegt hat', () => {
    expect(eingebauteAgb(mitEigenerFassung('terms'))).toBe(false);
    expect(agbAuszug(mitEigenerFassung('terms'), ['zahlung'])).toBeNull();
    expect(widerrufAusnahmen(mitEigenerFassung('withdrawal'))).toBeNull();
    expect(widerrufFolgenWaren(mitEigenerFassung('withdrawal'))).toBeNull();
    expect(datenschutzAuszug(mitEigenerFassung('privacy'), ['dateien'])).toBeNull();
  });

  it('liefert Ausnahmen, Folgen und Datenschutz aus den eingebauten Texten', () => {
    const settings = echteEinstellungen();
    expect(widerrufAusnahmen(settings)?.map((abschnitt) => abschnitt.id)).toEqual(['ausschluss', 'erloeschen']);
    expect(widerrufFolgenWaren(settings)?.id).toMatch(/^folgen-/);
    expect(datenschutzAuszug(settings, ['vorgaenge', 'dateien'])?.map((eintrag) => eintrag.id)).toEqual(['vorgaenge', 'dateien']);
  });
});

describe('Kundenservice: Häufige Fragen', () => {
  const settings = echteEinstellungen();
  const gruppen = kundenserviceFragen(settings, { zahlarten: ['Kreditkarte', 'PayPal'] });

  it('hat keine leeren Gruppen und eindeutige Kennungen', () => {
    expect(gruppen.length).toBeGreaterThan(0);
    for (const gruppe of gruppen) expect(gruppe.fragen.length, gruppe.id).toBeGreaterThan(0);
    const kennungen = alleFragen(gruppen).map((frage) => frage.id);
    expect(new Set(kennungen).size).toBe(kennungen.length);
    expect(new Set(gruppen.map((gruppe) => gruppe.id)).size).toBe(gruppen.length);
  });

  it('enthält keine unaufgelösten Platzhalter und verweist nur intern', () => {
    for (const frage of alleFragen(gruppen)) {
      const text = [frage.frage, ...frage.antwort].join(' ');
      expect(text, frage.id).not.toMatch(/undefined|NaN|\{[a-z]+\}|\[object/);
      if (frage.mehr) expect(frage.mehr.href, frage.id).toMatch(/^\//);
    }
  });

  it('nennt Versandarten mit Preis aus den Einstellungen und die Erreichbarkeit im Wortlaut', () => {
    const versand = alleFragen(gruppen).find((frage) => frage.id === 'versandarten');
    const text = versand?.antwort.join(' ') ?? '';
    for (const option of settings.shipping) {
      expect(text).toContain(option.label);
      expect(text).toContain(option.priceCents === 0 ? 'kostenfrei' : formatCents(option.priceCents));
    }
    const erreichbar = alleFragen(gruppen).find((frage) => frage.id === 'erreichbarkeit');
    expect(erreichbar?.antwort.join(' ')).toContain(erreichbarkeitSatz(erreichbarkeit(settings)));
  });

  it('nennt DHL als Versandpartner bei Lieferungen, nicht bei reiner Abholung (REQ-49)', () => {
    const antwort = (shipping: Settings['shipping']) =>
      alleFragen(kundenserviceFragen({ ...settings, shipping }, { zahlarten: null })).find((frage) => frage.id === 'versandarten')?.antwort.join(' ');
    expect(antwort(settings.shipping)).toContain('Wir versenden Ihre Bestellung mit DHL.');
    expect(antwort(settings.shipping.filter((option) => option.id === 'abholung'))).not.toContain('DHL');
  });

  it('lässt Antworten aus den eingebauten AGB weg, wenn eine eigene Fassung gilt', () => {
    const ohneAgb = alleFragen(kundenserviceFragen(mitEigenerFassung('terms'), { zahlarten: [] })).map((frage) => frage.id);
    for (const kennung of ['shop-bestellen', 'vertrag', 'anfrage-verbindlich', 'liefergebiet', 'abholung', 'lieferzeit', 'code-falsch', 'widerrufsrecht', 'mangel']) {
      expect(ohneAgb, kennung).not.toContain(kennung);
    }
    // Was nicht aus den AGB stammt, bleibt.
    expect(ohneAgb).toContain('versandarten');
    expect(ohneAgb).toContain('widerruf-online');
  });

  it('nennt ohne Online-Zahlung keine Zahlungsdienste', () => {
    const zahlarten = alleFragen(kundenserviceFragen(settings, { zahlarten: [] })).find((frage) => frage.id === 'zahlarten');
    expect(zahlarten?.antwort.join(' ')).not.toContain('Stripe');
  });
});

describe('Kundenservice: Abläufe und Versandklassen', () => {
  it('füllt Anzahlung und Vorlauf wie auf den Leistungsseiten', () => {
    const settings = echteEinstellungen();
    expect(ablaufWerte(settings)).toEqual({
      anzahlung: formatCents(settings.booking.depositCents),
      vorlauf: `${settings.booking.leadTimeDays} Tage`,
    });
  });

  it('nennt die Versandklassen als Satzteil', () => {
    expect(versandklassenText({ productClasses: ['zubehoer'] })).toBe('Zubehör und weitere Artikel aus dem Shop');
    expect(versandklassenText({ productClasses: ['code-schluessel', 'zylinder', 'zubehoer'] })).toBe(
      'Schlüssel nach Code, Zylinder und Schließungen sowie Zubehör und weitere Artikel aus dem Shop',
    );
    expect(versandklassenText({ productClasses: [] })).toBe('');
  });
});

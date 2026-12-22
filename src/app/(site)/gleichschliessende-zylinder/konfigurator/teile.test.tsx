import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { defaults } from '@/lib/data/defaults';
import { KEINE_HERSTELLER_VORGABE, systemeFuerSperrschliessung } from '@/lib/konfigurator';

import { ALLGEMEINE_ANFRAGE } from './kern';
import { AnfrageWeg, BksPz88Verweis, HerstellerAngabeWahl } from './teile';

const SYSTEME = systemeFuerSperrschliessung(defaults.hersteller());
const ohne = () => undefined;

describe('Konfigurator: Herstellerwahl ohne Herstellerpreise (FA-SHOP-04B)', () => {
  it('zeigt BKS und ABUS als wählbare Systeme mit Schriftzug, ohne Logo und ohne Betrag', () => {
    const html = renderToStaticMarkup(<HerstellerAngabeWahl systeme={SYSTEME} wert="" onWahl={ohne} />);
    expect(html).toContain('BKS');
    expect(html).toContain('ABUS');
    expect(html).not.toContain('BURG-WÄCHTER');
    expect(html).toContain('Keine Vorgabe');
    expect(html).toContain('Ihre Wahl geben wir an die Werkstatt weiter.');
    expect(html).not.toContain('<img');
    expect(html).not.toMatch(/€|EUR/);
    expect(html).not.toContain('—');
    expect(html.match(/name="hersteller"/g)).toHaveLength(SYSTEME.length + 1);
  });

  it('zeigt ein Logo nur, wenn der Stamm es freigegeben herausgibt (R12)', () => {
    const mitLogo = SYSTEME.map((s, i) => (i === 0 ? { ...s, logo: { url: '/api/medien/file/logo-test.png', alt: 'Logo BKS' } } : s));
    const html = renderToStaticMarkup(<HerstellerAngabeWahl systeme={mitLogo} wert={KEINE_HERSTELLER_VORGABE} onWahl={ohne} />);
    expect(html.match(/<img/g)).toHaveLength(1);
    // Der Name steht als Titel; das Logo daneben ist Schmuck, damit ihn ein Screenreader nur einmal vorliest.
    expect(html).toContain('alt=""');
    expect(html).not.toContain('Logo BKS');
    expect(html.match(/BKS/g)).toHaveLength(1);
  });
});

describe('Konfigurator: Verweis auf den Konfigurator für BKS PZ 88 (E-03)', () => {
  const zeigen = (marke: string | undefined, abCents?: number | null) =>
    renderToStaticMarkup(<BksPz88Verweis marke={marke} abCents={abCents} />).replace(/\s+/g, ' ');

  it('erscheint nur bei BKS und führt mit einem Knopf zum eigenen Konfigurator', () => {
    const html = zeigen('BKS', 4990);
    expect(html).toContain('BKS PZ 88 hat einen eigenen Konfigurator');
    expect(html).toContain('href="/bks-pz-88/gleichschliessend"');
    expect(html).toContain('Zum Konfigurator für BKS PZ 88');
    expect(html).toContain('Sie können auch hier mit BKS weitermachen.');
    expect(html).not.toMatch(/[–—]/);
    for (const marke of ['ABUS', undefined, '']) expect(zeigen(marke, 4990)).toBe('');
  });

  it('nennt den Preis nur aus den Daten, mit Steuer und Versand; ohne Freigabe keinen Betrag', () => {
    expect(zeigen('BKS', 4990).replace(/<[^>]+>/g, '')).toContain('Ein Zylinder kostet ab 49,90 €.');
    expect(zeigen('BKS', 4990)).toContain('Versandkosten');
    expect(zeigen('BKS', null)).not.toMatch(/€|Versandkosten/);
    expect(zeigen('BKS')).not.toMatch(/€|Versandkosten/);
  });
});

describe('Konfigurator: Weg in die Anfrage bei unbestätigtem Preis (FA-SHOP-04B, Punkt 6)', () => {
  it('nennt keinen Betrag und keinen Warenkorb, sondern den Weg in die Anfrage', () => {
    const html = renderToStaticMarkup(
      <AnfrageWeg sperrText="Der Preis für „Halbzylinder“ ist noch nicht bestätigt." href={ALLGEMEINE_ANFRAGE} hersteller="BKS" />,
    );
    expect(html).toContain('Der Preis für „Halbzylinder“ ist noch nicht bestätigt.');
    expect(html).toContain('Zusammenstellung als Anfrage schicken');
    expect(html).toContain('href="/service-und-termin/anfrage?thema=gleichschliessende-zylinder"');
    expect(html).not.toMatch(/€|EUR|Warenkorb/);
    expect(html).not.toContain('noch einmal');
  });

  it('nennt, was der Kunde selbst angeben soll, mit Hersteller und Zusatzkomponenten nur bei Wahl', () => {
    const mit = renderToStaticMarkup(<AnfrageWeg sperrText={null} href={ALLGEMEINE_ANFRAGE} hersteller="ABUS" komponenten />);
    expect(mit).toContain('Bauform, Maße und Anzahl je Tür, die Zahl der Schlüssel, Ihre Optionen und den Hersteller ABUS.');
    expect(mit).toContain('Zusatzkomponenten nennen Sie uns dort bitte auch.');
    const ohneWahl = renderToStaticMarkup(<AnfrageWeg sperrText={null} href={ALLGEMEINE_ANFRAGE} />);
    expect(ohneWahl).toContain('die Zahl der Schlüssel und Ihre Optionen.');
    expect(ohneWahl).not.toContain('Zusatzkomponenten');
    // Nichts geht mehr von allein mit (REQ-36: der Planer mit seinem Link ist entfallen).
    expect(mit + ohneWahl).not.toContain('gehen mit');
  });
});

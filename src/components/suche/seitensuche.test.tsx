import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { GlyphFahrzeug } from '@/components/visual/glyphen/fahrzeug';

import { Seitensuche, VorschlagInhalt, escapeAktion, naechsterAktiv, statusMeldung } from './seitensuche';

/* Seitensuche (Paket S1): Rolle, Name, Zielgrößen, Token-Klassen, Tastatur und Meldungen. Die Tastatur wird über
 * die reinen Funktionen geprüft, weil die Testumgebung keinen Browser hat. */

const html = (variante: 'kopf' | 'mobil' | 'menue') => renderToStaticMarkup(<Seitensuche variante={variante} />);

describe('Seitensuche als Formular', () => {
  it('ist ein Suchformular an /suche mit GET und Feld q', () => {
    const markup = html('kopf');
    expect(markup).toContain('role="search"');
    expect(markup).toContain('action="/suche"');
    expect(markup).toContain('method="get"');
    expect(markup).toMatch(/<input[^>]*name="q"/);
  });

  it('hat ein verstecktes Label und einen benannten Suchknopf', () => {
    const markup = html('mobil');
    expect(markup).toContain('>Website durchsuchen</label>');
    expect(markup).toMatch(/<button[^>]*aria-label="Suchen"/);
    expect(markup).toContain('sr-only');
  });

  it('ist ein Combobox-Feld mit Listbox und Anzeige der Vorschläge', () => {
    const markup = html('kopf');
    expect(markup).toContain('role="combobox"');
    expect(markup).toContain('aria-autocomplete="list"');
    expect(markup).toContain('aria-expanded="false"');
    expect(markup).toContain('role="listbox"');
    expect(markup).toContain('aria-live="polite"');
  });

  it('schaltet die Autovervollständigung des Browsers aus', () => {
    expect(html('kopf')).toMatch(/autocomplete="off"/i);
  });
});

describe('Maße und Tokens', () => {
  it('Variante kopf: Feld 56 px hoch, Schrift 18 px, Lupe 48 px rechts', () => {
    const markup = html('kopf');
    expect(markup).toContain('h-14');
    expect(markup).toContain('text-[1.125rem]');
    expect(markup).toMatch(/aria-label="Suchen" class="[^"]*right-1[^"]*h-12 w-12/);
    expect(markup).toContain('max-w-[560px]');
  });

  it('Varianten mobil und menue: Feld 48 px, Schrift text-eingabe, Lupe links', () => {
    for (const variante of ['mobil', 'menue'] as const) {
      const markup = html(variante);
      expect(markup).toContain('h-12');
      expect(markup).toContain('text-eingabe');
      expect(markup).toMatch(/aria-label="Suchen" class="[^"]*left-0\.5/);
    }
  });

  it('nutzt nur Token-Klassen, keine Standardpalette und kein Hex', () => {
    for (const variante of ['kopf', 'mobil', 'menue'] as const) {
      const markup = html(variante);
      expect(markup).not.toMatch(/\b(text|bg|border)-(slate|gray|zinc|blue|red|green|primary)-\d/);
      expect(markup).not.toMatch(/#[0-9a-fA-F]{3,6}\b/);
      expect(markup).toContain('rounded-feld');
    }
  });

  it('gibt dem Suchknopf eine Trefferfläche von mindestens 44 px', () => {
    expect(html('mobil')).toMatch(/aria-label="Suchen" class="[^"]*h-11 w-11/);
    expect(html('kopf')).toMatch(/aria-label="Suchen" class="[^"]*h-12 w-12/);
  });

  it('fügt keinen Zusatzknopf und keine Icon-Bibliothek hinzu', () => {
    const markup = html('kopf');
    expect((markup.match(/<button/g) ?? []).length).toBe(1);
    expect(markup).toContain('aria-hidden="true"');
  });
});

describe('Tastatur', () => {
  it('Pfeil runter bewegt vorwärts und springt vom Ende zum Anfang', () => {
    expect(naechsterAktiv(-1, 3, 'ArrowDown')).toBe(0);
    expect(naechsterAktiv(0, 3, 'ArrowDown')).toBe(1);
    expect(naechsterAktiv(2, 3, 'ArrowDown')).toBe(0);
  });

  it('Pfeil hoch bewegt rückwärts und springt vom Anfang zum Ende', () => {
    expect(naechsterAktiv(-1, 3, 'ArrowUp')).toBe(2);
    expect(naechsterAktiv(2, 3, 'ArrowUp')).toBe(1);
    expect(naechsterAktiv(0, 3, 'ArrowUp')).toBe(2);
  });

  it('ohne Vorschläge gibt es keine Markierung', () => {
    expect(naechsterAktiv(-1, 0, 'ArrowDown')).toBe(-1);
    expect(naechsterAktiv(-1, 0, 'ArrowUp')).toBe(-1);
  });

  it('andere Tasten lassen die Markierung unverändert', () => {
    expect(naechsterAktiv(1, 3, 'a')).toBe(1);
  });

  it('Escape schließt die Liste, danach leert es die Eingabe', () => {
    expect(escapeAktion(true, 'Zylinder')).toBe('schliessen');
    expect(escapeAktion(false, 'Zylinder')).toBe('leeren');
    expect(escapeAktion(false, '')).toBe('nichts');
  });
});

describe('Meldungen für Hilfstechnik', () => {
  it('meldet die Zahl der Vorschläge', () => {
    expect(statusMeldung(true, true, 5, 'zy')).toBe('5 Vorschläge');
    expect(statusMeldung(true, true, 1, 'zy')).toBe('1 Vorschlag');
  });

  it('meldet das Laden', () => {
    expect(statusMeldung(true, false, 0, 'zy')).toBe('Vorschläge werden geladen.');
  });

  it('meldet keine Treffer mit dem Hinweis auf Enter und Anruf', () => {
    expect(statusMeldung(true, true, 0, 'Fahrrad')).toBe(
      'Keine Vorschläge für „Fahrrad“. Drücken Sie Enter für alle Ergebnisse oder rufen Sie uns an.',
    );
  });

  it('meldet nichts unter zwei Zeichen oder bei geschlossener Liste', () => {
    expect(statusMeldung(true, true, 3, 'z')).toBe('');
    expect(statusMeldung(false, true, 3, 'zy')).toBe('');
  });
});

/* A-110, Paket P8: Inhalt der Vorschläge (Miniatur, Typ, Verfügbarkeit, Hinweis), Platzhalter, keine Preise. */

const basisEintrag = { bereich: 'Produkte' as const, suchtext: 'probe' };

describe('Vorschlag mit Miniatur und Angaben (A-110, P8)', () => {
  it('zeigt bei einem echten Foto eine Miniatur 40 × 40 px', () => {
    const markup = renderToStaticMarkup(
      <VorschlagInhalt
        treffer={{ ...basisEintrag, titel: 'Probeartikel', href: '/artikel/probe', typ: 'Artikel', bildUrl: '/media/probe.jpg' }}
        teile={[{ text: 'Probeartikel', treffer: false }]}
      />,
    );
    expect(markup).toMatch(/<img[^>]*width="40"/);
    expect(markup).toMatch(/<img[^>]*height="40"/);
    expect(markup).toMatch(/<img[^>]*alt=""/);
  });

  it('zeigt ohne Foto eine Glyphe je Typ statt eines Bildes', () => {
    const markup = renderToStaticMarkup(
      <VorschlagInhalt
        treffer={{ ...basisEintrag, titel: 'Schlüssel nach Code: HU 66', href: '/x', typ: 'Schlüssel nach Code', hinweis: 'Passende Produkte anzeigen' }}
        teile={[{ text: 'Schlüssel nach Code: HU 66', treffer: false }]}
      />,
    );
    expect(markup).not.toContain('<img');
    expect(markup).toContain('<svg');
    expect(markup).toContain('Schlüssel nach Code');
    expect(markup).toContain('Passende Produkte anzeigen');
  });

  it('nennt das Verfügbarkeitswort mit Glyphe, nie Farbe allein', () => {
    const markup = renderToStaticMarkup(
      <VorschlagInhalt
        treffer={{ ...basisEintrag, titel: 'Probeartikel', href: '/artikel/probe', typ: 'Artikel', verfuegbarkeit: 'nicht-lieferbar' }}
        teile={[{ text: 'Probeartikel', treffer: false }]}
      />,
    );
    expect(markup).toContain('Derzeit nicht lieferbar');
    expect(markup).toContain('<svg');
  });

  it('zeigt keine Preise (R9)', () => {
    const markup = renderToStaticMarkup(
      <VorschlagInhalt
        treffer={{ ...basisEintrag, titel: 'Probeartikel', href: '/artikel/probe', typ: 'Artikel', id: 'a1', verfuegbarkeit: 'lieferbar' }}
        teile={[{ text: 'Probeartikel', treffer: false }]}
      />,
    );
    expect(markup).not.toContain('€');
    expect(markup).toContain('Lieferbar');
  });

  it('zeigt bei Fahrzeugen die Glyphe Fahrzeug mit Typ und Hinweis (FZ-28)', () => {
    const markup = renderToStaticMarkup(
      <VorschlagInhalt
        treffer={{ bereich: 'Fahrzeuge', suchtext: 'volkswagen golf', titel: 'Volkswagen Golf', href: '/autoschluessel/marken/volkswagen/golf', typ: 'Fahrzeug', hinweis: 'Auto, Modellseite' }}
        teile={[{ text: 'Volkswagen Golf', treffer: false }]}
      />,
    );
    const fahrzeug = renderToStaticMarkup(<GlyphFahrzeug size={24} />);
    expect(markup).toContain(fahrzeug);
    expect(markup).toContain('>Fahrzeug<');
    expect(markup).toContain('Auto, Modellseite');
    expect(markup).not.toContain('€');
  });

  it('markiert den Treffer fett', () => {
    const markup = renderToStaticMarkup(
      <VorschlagInhalt
        treffer={{ ...basisEintrag, titel: 'Zylinder', href: '/z' }}
        teile={[{ text: 'Zylinder', treffer: true }]}
      />,
    );
    expect(markup).toContain('<strong class="font-bold">Zylinder</strong>');
  });
});

describe('Platzhalter des Feldes', () => {
  it('trägt den Platzhalter aus dem Auftrag und behält das Label', () => {
    const markup = html('kopf');
    expect(markup).toContain('placeholder="Produkt, Schlüsselcode oder Leistung suchen"');
    expect(markup).toContain('>Website durchsuchen</label>');
  });

  it('nimmt am Telefon und im Menü die kurze Fassung, die ganz ins Feld passt (A-177)', () => {
    for (const variante of ['mobil', 'menue'] as const) {
      const markup = html(variante);
      expect(markup).toContain('placeholder="Produkt, Code oder Leistung"');
      expect(markup).toContain('>Website durchsuchen</label>');
    }
  });
});

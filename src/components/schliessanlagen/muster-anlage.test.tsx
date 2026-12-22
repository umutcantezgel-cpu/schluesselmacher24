import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { MUSTER_SCHLUESSEL, MUSTER_TEXT, MUSTER_TUEREN, MusterAnlage } from './muster-anlage';

/* Muster-Schließanlage (REQ-38): fünf Türen, vier Schlüssel, markenfrei, auch ohne Bild verständlich. */

const ohneTrennung = (name: string) => name.replaceAll('\u00ad', '');
const html = renderToStaticMarkup(<MusterAnlage />);
const text = ohneTrennung(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');

describe('Muster-Schließanlage', () => {
  it('ist eine Tabelle mit Beschriftung, Zeilen- und Spaltenköpfen und Text in jeder Zelle', () => {
    expect(html).toMatch(/<caption[^>]*>Beispiel für einen Schließplan/);
    expect(html.match(/scope="col"/g)).toHaveLength(1 + MUSTER_SCHLUESSEL.length);
    expect(html.match(/scope="row"/g)).toHaveLength(MUSTER_TUEREN.length);
    const punkte = MUSTER_SCHLUESSEL.reduce((n, s) => n + s.tueren.length, 0);
    expect(html.match(/>öffnet</g)).toHaveLength(punkte);
    expect(html.match(/>öffnet nicht</g)).toHaveLength(MUSTER_TUEREN.length * MUSTER_SCHLUESSEL.length - punkte);
  });

  it('jeder Merksatz nennt im ersten Satz genau die Türen, die der Schlüssel öffnet', () => {
    expect(MUSTER_SCHLUESSEL[0].tueren).toHaveLength(MUSTER_TUEREN.length);
    for (const s of MUSTER_SCHLUESSEL.slice(1)) {
      const ersterSatz = s.merksatz.split('. ')[0].replace(`Der Schlüssel ${ohneTrennung(s.name)} öffnet `, '');
      const genannt = MUSTER_TUEREN.filter((tuer) => ersterSatz.includes(tuer));
      expect(genannt, s.name).toEqual(s.tueren.map((nr) => MUSTER_TUEREN[nr - 1]));
    }
    for (const s of MUSTER_SCHLUESSEL) expect(text).toContain(s.merksatz);
  });

  it('nennt sich erfunden und trägt keine Marke', () => {
    expect(text).toContain('Erfundenes Beispiel');
    expect(text).not.toMatch(/ABUS|BKS|Magtec/i);
    expect(html).not.toMatch(/<img/);
  });

  it('kompakt: Erklärung und Tabelle ohne Merksätze, für das aufklappbare Beispiel im Konfigurator', () => {
    const kompakt = renderToStaticMarkup(<MusterAnlage kompakt />);
    expect(kompakt).toContain(MUSTER_TEXT);
    expect(kompakt).toContain('<table');
    expect(kompakt).not.toContain('<dl');
    expect(html).not.toContain(MUSTER_TEXT);
  });
});

import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { AufmassHinweis } from '@/components/forms/aufmass-hinweis';
import { defaults } from '@/lib/data/defaults';
import type { SystemZylinder } from '@/lib/zylindersystem/typen';

import { ZubehoerFelder } from './zubehoer-felder';

/* Plätze P02, P03 und P04 des Medien-Pakets (REQ-64): bis zur Lieferung wie bisher, danach mit Bild. Erfundene Bilder. */

const bilder = vi.hoisted(() => ({}) as Record<string, { url: string; alt: string }>);
vi.mock('@/bilder/formularbilder', () => ({ FORMULARBILDER: bilder }));

/** ABUS Magtec führt seine Schlösser seit A-202 als eigene Position; das Kästchen am Halbzylinder bleibt für andere Systeme. */
const daten = { ...defaults.abusMagtec(), schloesser: [], zubehoer: { ...defaults.abusMagtec().zubehoer, vorhaengeschloss: { halbzylinderAussenMm: 30 } } };
const halb: SystemZylinder = { uid: 'z', ausfuehrung: 'halb', aussenMm: 30, tuer: '', menge: 1 };
const zubehoer = () => renderToStaticMarkup(<ZubehoerFelder daten={daten} zylinder={halb} weg="einzel" onChange={() => {}} />);
const hinweis = () => renderToStaticMarkup(<AufmassHinweis position="mitte" />);

describe('Bilder am Zubehör und im Aufmaß-Hinweis (REQ-64)', () => {
  it('ohne Lieferung kein Bild und kein leerer Rahmen, im Hinweis das gezeichnete Lineal', () => {
    expect(zubehoer()).toContain('Vorhängeschloss für diesen Halbzylinder dazu');
    expect(zubehoer()).not.toContain('<img');
    expect(hinweis()).not.toContain('<img');
    expect(hinweis().match(/<svg/g)).toHaveLength(2);
  });

  it('nach der Lieferung je ein Bild mit Alternativtext am Zubehör; das Zeichen im Hinweis ist Zierde', () => {
    for (const id of ['P02', 'P03', 'P04']) bilder[id] = { url: `/${id}.webp`, alt: `Testbild ${id}` };
    const html = zubehoer();
    expect(html.match(/<img/g)).toHaveLength(2);
    for (const id of ['P02', 'P03']) expect(html).toContain(`alt="Testbild ${id}"`);
    expect(hinweis()).toMatch(/<img alt=""/);
    // Statt des Lineals; die Spitze der Sprechblase bleibt.
    expect(hinweis().match(/<svg/g)).toHaveLength(1);
  });
});

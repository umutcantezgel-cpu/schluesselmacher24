import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { bildAusRegister } from '@/bilder/register';

import { FEHLER_BILD, FehlerAnsicht } from './fehler-ansicht';

/* A-099: Die Fehleransicht zeigt DE-09 (Fusionslauf, T11); bis es geliefert ist, B05 (Dokument 09, Abschnitt 3.16)
 * statt eines leeren Rahmens. Sobald DE-09 im Register steht, wechselt die Ansicht ohne Codeänderung. */
describe('Bild der Fehleransicht', () => {
  it('nimmt DE-09, sobald es eingelesen ist, sonst B05 in 16:9', () => {
    expect(FEHLER_BILD).toEqual(bildAusRegister('DE-09') ? { bildId: 'DE-09', ratio: '4/3' } : { bildId: 'B05', ratio: '16/9' });
    expect(bildAusRegister(FEHLER_BILD.bildId), 'das gewählte Bild steht im Register').toBeDefined();
  });

  it('zeigt das Bild und keinen leeren Rahmen', () => {
    const html = renderToStaticMarkup(
      <FehlerAnsicht eyebrow="Fehler 404" title="Seite nicht gefunden" lead="Diese Adresse gibt es nicht." aktionen={null} />,
    );
    const eintrag = bildAusRegister(FEHLER_BILD.bildId)!;
    expect(html).toContain(`alt="${eintrag.alt}"`);
    expect(html).not.toMatch(/data-bild-id=/);
  });
});

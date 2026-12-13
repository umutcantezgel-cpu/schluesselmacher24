import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { FehlerAnsicht } from './fehler-ansicht';

/* A-158: Die Fehleransicht zeigt den Moment „verlorener Schlüssel“ (GE097) statt der Zeichnung DE-09.
 * Das Bild schmückt nur; Titel und Text tragen die Meldung. */
describe('Bild der Fehleransicht', () => {
  it('zeigt den Moment GE097 als schmückendes Bild und keinen leeren Rahmen', () => {
    const html = renderToStaticMarkup(
      <FehlerAnsicht eyebrow="Fehler 404" title="Seite nicht gefunden" lead="Diese Adresse gibt es nicht." aktionen={null} />,
    );
    expect(html).toMatch(/<div aria-hidden="true" data-moment="GE097"/);
    expect(html).toContain('alt=""');
    expect(html).toContain('nicht-gefunden');
    expect(html).not.toMatch(/data-bild-id=/);
  });
});

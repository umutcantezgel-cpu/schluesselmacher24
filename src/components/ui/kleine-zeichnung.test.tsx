import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { Alert } from './alert';
import { KleineZeichnung } from './kleine-zeichnung';

describe('KleineZeichnung (Runde 4, DE-01 bis DE-10)', () => {
  it('zeigt eine Zeichnung aus dem Register eingepasst, mit Alt-Text und durchsichtigem Rahmen', () => {
    const html = renderToStaticMarkup(<KleineZeichnung bildId="DE-07" />);
    expect(html).toContain('data-zeichnung="DE-07"');
    expect(html).toContain('object-contain');
    expect(html).toContain('bg-transparent');
    expect(html).toContain('alt="Leerer Drahtkorb mit umgelegten Griffen"');
    expect(html).toContain('hidden sm:block');
    expect(html).toContain('width:88px');
  });

  it('bleibt auf Wunsch auch unter 640 px sichtbar und nimmt die Größe an', () => {
    const html = renderToStaticMarkup(<KleineZeichnung bildId="DE-01" groesse={160} nurAbSm={false} />);
    expect(html).not.toContain('hidden sm:block');
    expect(html).toContain('width:160px');
  });

  it('rendert nichts ohne Bild im Register', () => {
    expect(renderToStaticMarkup(<KleineZeichnung bildId="DE-99" />)).toBe('');
  });
});

describe('Alert „nachweis“ mit Zeichnung', () => {
  it('setzt die übergebene Zeichnung an den rechten Rand, ohne Bild bleibt der Rand leer', () => {
    const mit = renderToStaticMarkup(
      <Alert tone="nachweis" title="Berechtigung nachweisen" bild={<KleineZeichnung bildId="DE-10" className="ml-auto self-center" />}>
        Text
      </Alert>,
    );
    expect(mit).toContain('data-zeichnung="DE-10"');
    expect(mit).toContain('ml-auto');
    const ohne = renderToStaticMarkup(<Alert tone="nachweis" title="Berechtigung nachweisen">Text</Alert>);
    expect(ohne).not.toContain('data-zeichnung');
  });
});

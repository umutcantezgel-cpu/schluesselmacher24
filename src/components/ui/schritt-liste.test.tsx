import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { SchrittListe } from './schritt-liste';

describe('Schrittliste (A-177)', () => {
  const schritte = [
    { titel: 'Anfrage stellen', text: 'Tür und Anliegen beschreiben.' },
    { titel: 'Beratung', text: 'Wir klären Maße und Teile.' },
  ];

  it('zeigt je Schritt Zahlkreis, Titel und Erklärung, ohne Pillen darüber', () => {
    const html = renderToStaticMarkup(<SchrittListe schritte={schritte} />);
    expect(html.match(/<li\b/g)).toHaveLength(2);
    expect(html).toContain('<span aria-hidden="true" class="flex h-7 w-7');
    expect(html).toContain('>2</span><div class="min-w-0 pt-px">');
    expect(html).not.toContain('rounded-knopf');
  });

  it('liest Titel und Erklärung mit unsichtbarem Doppelpunkt vor und fährt gestaffelt ein', () => {
    const html = renderToStaticMarkup(<SchrittListe schritte={schritte} />);
    expect(html).toContain(
      '<span class="block font-semibold text-foreground"><span class="sr-only">Schritt 1: </span>Anfrage stellen<span class="sr-only">:</span> </span>Tür und Anliegen beschreiben.',
    );
    expect(html.match(/data-ein="wait"/g)).toHaveLength(2);
  });
});

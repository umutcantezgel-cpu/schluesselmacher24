import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { leistungsWissen } from '@/lib/leistungen/wissen';

import { LeistungsWissen } from './leistungs-wissen';

describe('LeistungsWissen', () => {
  it('zeigt Normen und Begriffe mit Link zum Eintrag im Portal', () => {
    const html = renderToStaticMarkup(<LeistungsWissen wissen={leistungsWissen('tuerschliesser')} />);
    expect(html).toContain('Normen und Fachbegriffe');
    expect(html).toContain('href="/informationsportal/normen#norm-din-en-1154"');
    expect(html).toContain('href="/informationsportal/lexikon#begriff-feststellanlage"');
    expect(html).toContain('href="/informationsportal/lexikon"');
  });

  it('nennt nur die Normen, wenn keine Begriffe zugeordnet sind', () => {
    const html = renderToStaticMarkup(<LeistungsWissen wissen={leistungsWissen('aussenhautsicherung')} />);
    expect(html).toContain('Normen zu dieser Leistung');
    expect(html).toContain('DIN EN 1627');
    expect(html).not.toContain('Zum Lexikon');
  });

  it('bleibt ohne Zuordnung leer', () => {
    expect(renderToStaticMarkup(<LeistungsWissen wissen={leistungsWissen('alarmtechnik')} />)).toBe('');
  });
});

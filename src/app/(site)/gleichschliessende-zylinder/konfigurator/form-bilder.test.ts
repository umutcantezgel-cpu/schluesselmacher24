import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { bildAusRegister } from '@/bilder/register';
import { BAUFORM_BILD } from '@/lib/konfigurator/bauform-bild';

import { formBilder } from './form-bilder';

/* A-099: Die Bauform-Karten im Konfigurator zeigen K19 bis K21 (Dokument 12, Nr. 15 und Abschnitt 5.2). Der Server
 * löst die IDs auf; der Client-Konfigurator bekommt nur Adresse, Alt-Text und Maße und lädt das Register nicht. */
describe('Formbilder im Konfigurator (A-099)', () => {
  it('ordnet Doppel-, Knauf- und Halbzylinder K19, K20 und K21 zu', () => {
    expect(BAUFORM_BILD).toEqual({ doppelzylinder: 'K19', knaufzylinder: 'K20', halbzylinder: 'K21' });
  });

  it('reicht jedes eingelesene Formbild als schlichte Daten weiter', () => {
    const bilder = formBilder();
    for (const [form, id] of Object.entries(BAUFORM_BILD)) {
      const eintrag = bildAusRegister(id!);
      if (!eintrag) {
        expect(bilder[form], form).toBeUndefined();
        continue;
      }
      expect(bilder[form], form).toMatchObject({ alt: eintrag.alt, width: eintrag.breite, height: eintrag.hoehe });
      expect(bilder[form]?.url, form).toBeTruthy();
    }
    expect(Object.keys(bilder).length).toBeGreaterThan(0);
  });

  it('der Client-Konfigurator lädt weder Register noch Server-Hilfe und zeigt „Symbolbild“', () => {
    const quelle = readFileSync(path.join(__dirname, 'konfigurator.tsx'), 'utf8');
    expect(quelle).not.toMatch(/@\/bilder\/register|bildstelle-register|\.\/form-bilder/);
    expect(quelle).toContain('bildLage="oben"');
    expect(quelle).toContain('>Symbolbild</span>');
    expect(readFileSync(path.join(__dirname, 'page.tsx'), 'utf8')).toContain('formBilder={formBilder()}');
  });
});

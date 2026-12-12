import { existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { signaturFuer } from './band-signatur';

const ORDNER = path.join(process.cwd(), 'src/bilder/signatur');

describe('Signaturmotive des dunklen Bandes (Runde 7)', () => {
  it('ordnet jedem Bereich über den ersten Pfadteil sein Motiv zu', () => {
    expect(signaturFuer('/autoschluessel/marken/vw')).toBe('schliessbart');
    expect(signaturFuer('/schluessel-nach-code')).toBe('profilnuten');
    expect(signaturFuer('/schliessanlagen')).toBe('kern');
    expect(signaturFuer('/sicherheitstechnik/videoueberwachung')).toBe('guilloche');
    expect(signaturFuer('/kundenservice/zahlung')).toBe('federachse');
  });

  it('lässt Bereiche ohne Motiv bei der bisherigen Bühne', () => {
    expect(signaturFuer('/')).toBeNull();
    expect(signaturFuer('/standorte/wetzlar')).toBeNull();
    expect(signaturFuer('/partner-werden')).toBeNull();
    expect(signaturFuer(null)).toBeNull();
  });

  it('hat je Motiv eine Desktop- und eine Mobilfassung unter 120 KB', () => {
    const dateien = readdirSync(ORDNER);
    const motive = new Set(dateien.map((d) => d.replace(/-(desktop|mobil)\.webp$/, '')));
    expect(motive.size).toBe(9);
    for (const motiv of motive) {
      for (const fassung of ['desktop', 'mobil']) {
        const datei = path.join(ORDNER, `${motiv}-${fassung}.webp`);
        expect(existsSync(datei), datei).toBe(true);
        expect(statSync(datei).size).toBeLessThan(120 * 1024);
      }
    }
  });
});

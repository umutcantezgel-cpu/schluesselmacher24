// Selbsttest für motive-einlesen.mjs (A-186): node --test _werkstatt/ausbau/werkzeuge/motive-einlesen.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { WURZEL, fenster, pruefeEintrag, registerQuelltext, xmpPaket } from './motive-einlesen.mjs';

const gut = {
  id: 'doppelzylinder-messing-werkbank',
  herkunft: 'SW-270102-3',
  quelle: '_werkstatt/ausbau/bilder/eingang/beispiel.jpeg',
  oben: 40,
  alt: 'Messingfarbener Doppelzylinder liegt auf einer dunkelgrauen Werkbank.',
  unterschrift: 'Doppelzylinder: von beiden Seiten mit dem Schlüssel bedienbar.',
  seite: '/informationsportal/lexikon',
  anker: 'doppelzylinder',
};

test('pruefeEintrag: ein guter Eintrag hat keine Fehler', () => {
  assert.deepEqual(pruefeEintrag(gut), []);
});

test('pruefeEintrag: Wir-Form, KI, Symbolbild, Klammern, Länge, Pfad und Fenster fallen auf', () => {
  const faelle = [
    { unterschrift: 'Wir fertigen Doppelzylinder nach Ihren Maßen an.' },
    { unterschrift: 'Ein mit KI erzeugter Doppelzylinder auf der Werkbank.' },
    { alt: 'Symbolbild: Doppelzylinder auf einer dunklen Werkbank.' },
    { alt: 'Doppelzylinder (Messing) auf einer dunklen Werkbank.' },
    { alt: 'Zu kurz.' },
    { seite: 'ratgeber/ohne-schraegstrich' },
    { oben: 101 },
    { id: 'Gross_und_falsch' },
    { herkunft: 'SW-1' },
    { anker: 'Leer Zeichen' },
  ];
  for (const fall of faelle) assert.ok(pruefeEintrag({ ...gut, ...fall }).length > 0, JSON.stringify(fall));
});

test('fenster: 4:3 aus dem Hochformat, oben 0 und 100 an den Rändern, mittig im Querformat', () => {
  assert.deepEqual(fenster(1752, 2336, 0), { left: 0, top: 0, width: 1752, height: 1314 });
  assert.deepEqual(fenster(1752, 2336, 100), { left: 0, top: 1022, width: 1752, height: 1314 });
  assert.deepEqual(fenster(2000, 1000, 50), { left: 334, top: 0, width: 1333, height: 1000 });
});

test('xmpPaket: KI-Herkunft nach IPTC, Alt-Text und Unterschrift, Sonderzeichen maskiert', () => {
  const xmp = xmpPaket({ alt: 'Schlüssel & Zylinder <Messing>', unterschrift: 'Maß "A" außen' });
  assert.match(xmp, /Iptc4xmpExt:DigitalSourceType="http:\/\/cv\.iptc\.org\/newscodes\/digitalsourcetype\/trainedAlgorithmicMedia"/);
  assert.match(xmp, /<Iptc4xmpCore:AltTextAccessibility>.*Schlüssel &amp; Zylinder &lt;Messing&gt;/);
  assert.match(xmp, /<dc:title>.*Maß &quot;A&quot; außen/);
});

test('registerQuelltext: Kopf und Funktionen bleiben, Liste und Importe kommen aus den Einträgen', () => {
  const vorlage = readFileSync(join(WURZEL, 'src/bilder/motive.ts'), 'utf8');
  const text = registerQuelltext(vorlage, [{ ...gut, unterschrift: "Maß 'A' außen, Maß B innen am Zylinder.", breite: 1600, hoehe: 1200 }]);
  assert.match(text, /^import type \{ StaticImageData \} from 'next\/image';\nimport motivDoppelzylinderMessingWerkbank from '\.\/motive\/doppelzylinder-messing-werkbank\.webp';/);
  assert.match(text, /export const MOTIVE: readonly MotivEintrag\[\] = \[\n  \{\n    id: 'doppelzylinder-messing-werkbank',/);
  assert.match(text, /unterschrift: 'Maß \\'A\\' außen, Maß B innen am Zylinder\.',/);
  assert.match(text, /anker: 'doppelzylinder',/);
  assert.ok(text.includes('export function motivZuAnker('));
  assert.equal(text.match(/\/\*\* Ende der Motivliste \*\//g)?.length, 1);
  assert.throws(() => registerQuelltext('ohne Gerüst', []), /Gerüst unvollständig/);
});

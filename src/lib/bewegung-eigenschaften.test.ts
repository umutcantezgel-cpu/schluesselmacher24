import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { eigenschaftenDerFunktion, keyframeVorkommen, keyframesIn, waapiAufrufe } from './bewegung-eigenschaften-lesen';

/**
 * Wächter für K-007 („Animiert werden nur `transform` und `opacity`. Erlaubt sind außerdem `stroke-dashoffset`, Masken
 * und `clip-path`“, A-194 Ü3). Er arbeitet mit einer Erlaubnisliste (`ERLAUBT`); jede andere Eigenschaft ist ein Verstoß:
 * - CSS: jede Angabe in jeder `@keyframes`-Regel unter `src` (auch mit Herstellerpräfix, in jeder Schreibweise, mit
 *   Anführungszeichen um den Namen), dazu `@apply` und andere At-Regeln darin. Gelesen mit postcss; die Zahl der Regeln
 *   muss der Zahl aller `@…keyframes`-Vorkommen außerhalb von Kommentaren entsprechen.
 * - WAAPI: die Schlüssel im ersten Argument jedes Aufrufs `….animate(…)` in `src` (`.ts`, `.tsx`, ohne Tests). Gelesen
 *   mit dem TypeScript-Parser: Kommentare, Textliterale und reguläre Ausdrücke täuschen nichts vor und verdecken nichts.
 *   Steht dort kein Literal mit festen Schlüsseln (Variable, Funktionsaufruf, `[name]:`, `...rest`, `{ top }`), gilt der
 *   Aufruf als ungeprüft und muss begründet in `UNGEPRUEFT` stehen.
 *
 * Nicht erfasst (Grenzen):
 * - CSS-`transition` auf Layout-Eigenschaften und Stilzuweisungen je Bild (`el.style.top = …` per requestAnimationFrame).
 * - framer-motion (`animate={{ … }}`, `whileTap`, `animate(wert, …)` ohne Punkt).
 * - `new KeyframeEffect(…)`, `animate` über einen Zweitnamen, `['animate']` oder `.call`; `@keyframes` in Textliteralen
 *   von TS-Dateien.
 * - Einträge in `UNGEPRUEFT`: Geprüft sind die Objektliterale der genannten Funktion. Dass der Aufruf seine
 *   Schlüsselbilder nur von dort bekommt, ist am Code gelesen, nicht geprüft.
 */
const WURZEL = process.cwd();

/**
 * Eigenschaften, die sich bewegen dürfen; keine löst Layout aus. `translate`, `scale` und `rotate` sind die Einzelformen
 * von `transform`; `visibility` springt nur zwischen sichtbar und verborgen (`sm24-vorhang-weg`, B-54). Eigene
 * Eigenschaften (`--x`) stehen nicht darauf: Erst ihre Verwendung zeigt, was sich bewegt.
 */
const ERLAUBT = /^(transform|translate|scale|rotate|opacity|stroke-dashoffset|clip-path|mask(-[a-z-]+)?|visibility)$/;

/**
 * Bekannte Ausnahmen. Jede Zeile nennt Datei, Keyframe und Eigenschaft und begründet, warum die Animation bleiben darf.
 * Ein Eintrag, der im Code nichts mehr trifft, lässt den Test scheitern, damit keine toten Ausnahmen liegen bleiben.
 */
const AUSNAHMEN: { datei: string; keyframe: string; eigenschaft: string; grund: string }[] = [
  {
    datei: 'src/app/(site)/globals.css',
    keyframe: 'sm24-lesen-aktiv',
    eigenschaft: 'color',
    grund:
      'Lesefortschritt B-24, so im Register von K-007: Die Nummer des Abschnitts an der Leselinie steht in Primärfarbe. ' +
      'Anfang und Ende sind gleich, es gibt keinen Verlauf; der Wechsel malt neu und löst kein Layout aus.',
  },
];

/**
 * Aufrufe ohne feste Schlüssel im ersten Argument. `quelle` nennt die Funktion derselben Datei, die die Schlüsselbilder
 * baut; ihre Objektliterale müssen genau `eigenschaften` ergeben (Steuerschlüssel wie `offset` zählen nicht).
 */
const UNGEPRUEFT: { datei: string; aufruf: string; quelle: string; eigenschaften: string[]; grund: string }[] = [
  {
    datei: 'src/components/visual/interaktiv/fraesbahn-bewegung.tsx',
    aufruf: 'fraeser.animate(bilder)',
    quelle: 'bahnSchluesselbilder',
    eigenschaften: ['transform'],
    grund: 'Fräsbahn B-01: `bilder` ist das Ergebnis von `bahnSchluesselbilder`, je Bahnpunkt ein `translate` mit `offset`.',
  },
  {
    datei: 'src/components/visual/interaktiv/fraesbahn-bewegung.tsx',
    aufruf: 'heber.animate(abheben)',
    quelle: 'abhebenSchluesselbilder',
    eigenschaften: ['transform'],
    grund: 'Abheben des Fräsers B-01: `abheben` ist das Ergebnis von `abhebenSchluesselbilder`, zwei Bilder mit `translate`.',
  },
  {
    datei: 'src/lib/werkstatt/ansicht.ts',
    aufruf: 'blende.animate([kreis(0), kreis(voll)])',
    quelle: 'kreis',
    eigenschaften: ['clip-path'],
    grund: 'Kreisblende B-76 wächst über die Seite: `kreis` liefert nur `clipPath: circle(…)` für die eigene Fläche `blende`.',
  },
  {
    datei: 'src/lib/werkstatt/ansicht.ts',
    aufruf: 'blende.animate([kreis(voll), kreis(0)])',
    quelle: 'kreis',
    eigenschaften: ['clip-path'],
    grund: 'Kreisblende B-76 schrumpft zurück: dieselbe Funktion `kreis`, nur in umgekehrter Reihenfolge.',
  },
];

interface Verstoss {
  datei: string;
  keyframe: string;
  eigenschaft: string;
}

function cssVerstoesse(datei: string, css: string): Verstoss[] {
  return keyframesIn(css).flatMap((keyframe) =>
    keyframe.eigenschaften.filter((name) => !ERLAUBT.test(name)).map((name) => ({ datei, keyframe: keyframe.name, eigenschaft: name })),
  );
}

function waapiVerstoesse(datei: string, text: string): Verstoss[] {
  return waapiAufrufe(datei, text).flatMap((aufruf) =>
    (aufruf.eigenschaften ?? [])
      .filter((name) => !ERLAUBT.test(name))
      .map((name) => ({ datei, keyframe: `.animate (Zeile ${aufruf.zeile})`, eigenschaft: name })),
  );
}

function ungepruefteAufrufe(datei: string, text: string): string[] {
  return waapiAufrufe(datei, text).flatMap((aufruf) => (aufruf.eigenschaften === null ? [`${datei}: ${aufruf.ausdruck}`] : []));
}

/** Pfad (relativ zur Wurzel) und Text jeder Datei unter `src`, deren Name zu `endung` passt; ohne Tests. */
function quelldateien(endung: RegExp): [datei: string, text: string][] {
  return readdirSync(path.join(WURZEL, 'src'), { withFileTypes: true, recursive: true })
    .filter((eintrag) => eintrag.isFile() && endung.test(eintrag.name) && !/\.test\.tsx?$/.test(eintrag.name))
    .map((eintrag) => path.join(eintrag.parentPath, eintrag.name))
    .map((datei) => [path.relative(WURZEL, datei).split(path.sep).join('/'), readFileSync(datei, 'utf8')]);
}

const CSS_DATEIEN = quelldateien(/\.css$/);
const TS_DATEIEN = quelldateien(/\.tsx?$/);
const VERSTOESSE: Verstoss[] = [
  ...CSS_DATEIEN.flatMap(([datei, text]) => cssVerstoesse(datei, text)),
  ...TS_DATEIEN.flatMap(([datei, text]) => waapiVerstoesse(datei, text)),
];

describe('Keyframes und WAAPI nach K-007 (Erlaubnisliste)', () => {
  it('findet die Keyframes im Quelltext', () => {
    expect(CSS_DATEIEN.flatMap(([, text]) => keyframesIn(text)).length).toBeGreaterThanOrEqual(60);
  });

  it('zählt in jeder CSS-Datei jedes @keyframes-Vorkommen mit', () => {
    const abweichend = CSS_DATEIEN.flatMap(([datei, text]) => {
      const erkannt = keyframesIn(text).length;
      const vorkommen = keyframeVorkommen(text);
      return erkannt === vorkommen ? [] : [`${datei}: ${erkannt} erkannt, ${vorkommen} Vorkommen`];
    });
    expect(abweichend).toEqual([]);
  });

  it('findet die .animate-Aufrufe im Quelltext und liest ihre festen Schlüssel', () => {
    const aufrufe = TS_DATEIEN.flatMap(([datei, text]) => waapiAufrufe(datei, text));
    expect(aufrufe.length).toBeGreaterThanOrEqual(9);
    expect(aufrufe.flatMap((aufruf) => aufruf.eigenschaften ?? [])).toEqual(expect.arrayContaining(['transform', 'opacity', 'clip-path']));
  });

  it('animiert nur Eigenschaften der Erlaubnisliste (CSS-Keyframes und WAAPI-Aufrufe mit festen Schlüsseln)', () => {
    const offen = VERSTOESSE.filter(
      (v) => !AUSNAHMEN.some((a) => a.datei === v.datei && a.keyframe === v.keyframe && a.eigenschaft === v.eigenschaft),
    );
    expect(offen.map((v) => `${v.datei}: ${v.keyframe} animiert ${v.eigenschaft}`)).toEqual([]);
  });

  it('hält keine Ausnahme ohne Treffer und keine ohne Begründung', () => {
    for (const ausnahme of AUSNAHMEN) {
      expect(ausnahme.grund.trim().length, ausnahme.keyframe).toBeGreaterThan(20);
      expect(
        VERSTOESSE.some((v) => v.datei === ausnahme.datei && v.keyframe === ausnahme.keyframe && v.eigenschaft === ausnahme.eigenschaft),
        `Ausnahme ohne Treffer: ${ausnahme.keyframe}`,
      ).toBe(true);
    }
  });

  it('führt jeden Aufruf ohne feste Schlüssel in UNGEPRUEFT, ohne unbekannten Aufruf und ohne toten Eintrag', () => {
    const gefunden = TS_DATEIEN.flatMap(([datei, text]) => ungepruefteAufrufe(datei, text));
    expect(gefunden.sort()).toEqual(UNGEPRUEFT.map((eintrag) => `${eintrag.datei}: ${eintrag.aufruf}`).sort());
  });

  it('belegt jeden Eintrag in UNGEPRUEFT: Grund, nur erlaubte Eigenschaften, und genau diese baut die genannte Funktion', () => {
    for (const { datei, aufruf, quelle, eigenschaften, grund } of UNGEPRUEFT) {
      expect(grund.trim().length, aufruf).toBeGreaterThan(20);
      expect(eigenschaften.filter((name) => !ERLAUBT.test(name)), aufruf).toEqual([]);
      expect(eigenschaftenDerFunktion(datei, readFileSync(path.join(WURZEL, datei), 'utf8'), quelle), `${aufruf} aus ${quelle}`).toEqual(eigenschaften);
    }
  });
});

describe('Selbsttest des Wächters an Attrappen: CSS-Keyframes', () => {
  /** Verstöße als „Keyframe: Eigenschaft“. */
  const css = (text: string) => cssVerstoesse('test.css', text).map((v) => `${v.keyframe}: ${v.eigenschaft}`);

  it('meldet Layout-Eigenschaften bei Präfix, Großschreibung, Namen in Anführungszeichen und logischen Namen', () => {
    const attrappe = `
      /* top: 0 und @keyframes in einem Kommentar zählen nicht */
      @-webkit-keyframes praefix { from { top: 0; } }
      @KEYFRAMES gross { to { LEFT: 100%; } }
      @keyframes "anfuehrung" { from { width: 1px; } }
      @media (width > 1px) { @keyframes logisch { from { inset-block-start: 0; } to { margin-left: 2px; } } }
    `;
    expect(keyframesIn(attrappe).length).toBe(keyframeVorkommen(attrappe));
    expect(css(attrappe)).toEqual(['praefix: top', 'gross: left', 'anfuehrung: width', 'logisch: inset-block-start', 'logisch: margin-left']);
  });

  it('liest nach einer Klammer oder einem Kommentarzeichen in einem CSS-Text weiter (content: "}")', () => {
    expect(css(`@keyframes text { from { content: "} /*"; } to { top: 0; } }`)).toEqual(['text: content', 'text: top']);
  });

  it('meldet eigene Eigenschaften (--x), offset und @apply in Keyframes', () => {
    expect(css('@keyframes eigen { to { --Weg: 1px; offset: none; @apply top-0; } }')).toEqual(['eigen: --Weg', 'eigen: offset', 'eigen: @apply']);
  });
});

describe('Selbsttest des Wächters an Attrappen: WAAPI', () => {
  const waapi = (text: string) => waapiVerstoesse('test.ts', text).map((v) => `${v.keyframe}: ${v.eigenschaft}`);
  const ungeprueft = (text: string) => ungepruefteAufrufe('test.ts', text);

  it('meldet den Mengenwähler vor B-75 (Text aus Commit 7b2a41ff mit [seite]:) als ungeprüften Aufruf', () => {
    const vorB75 = `
      const rollen = (richtung: 1 | -1) => {
        const feld = feldRef.current;
        if (!feld || typeof feld.animate !== 'function') return;
        if (document.documentElement.dataset.bewegung !== 'an') return;
        const seite = richtung > 0 ? 'paddingTop' : 'paddingBottom';
        feld.animate([{ [seite]: '18px' }, { [seite]: '0px' }], { duration: 240, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
      };
    `;
    expect(ungeprueft(vorB75)).toEqual(["test.ts: feld.animate([{ [seite]: '18px' }, { [seite]: '0px' }])"]);
  });

  it('meldet Layout-Eigenschaften, die als fester Schlüssel dastehen, in jeder Schreibweise des Aufrufs', () => {
    const attrappe = [
      "el.animate([{ paddingTop: '0px' }, { paddingTop: '8px' }], 300);",
      "el?.animate ({ top: ['0px', '1px'] }, 300);",
      "el.animate?.([{ 'margin-block': 0, offset: 0 }], { duration: 200 });",
      "el.animate /* Weg */ ([{ '--weg': 0, cssOffset: 0 }], 200);",
    ].join('\n');
    expect(waapi(attrappe)).toEqual([
      '.animate (Zeile 1): padding-top',
      '.animate (Zeile 2): top',
      '.animate (Zeile 3): margin-block',
      '.animate (Zeile 4): --weg',
      '.animate (Zeile 4): css-offset',
    ]);
  });

  it('führt Variable, Aufruf, Spread, Kurzschreibweise und fehlendes Argument als ungeprüft', () => {
    const argumente = ['bilder', '[kreis(0)]', '[{ ...rest }]', '[{ opacity: 0 }, { top }]', '[...bilder]', '{}', 'an ? { top: 0 } : null', ''];
    expect(argumente.flatMap((argument) => ungeprueft(`el.animate(${argument});`))).toEqual(argumente.map((argument) => `test.ts: el.animate(${argument})`));
  });

  it('übergeht Aufrufe in Kommentaren und Texten, ein // im Text verdeckt den Aufruf dahinter nicht', () => {
    const attrappe = [
      "// el.animate([{ top: '0px' }], 300)",
      "const text = 'el.animate(bilder)';",
      "const ziel = 'https://beispiel.de'; const muster = /['`]/; el.animate([{ height: 0 }], 200);",
    ].join('\n');
    expect(ungeprueft(attrappe)).toEqual([]);
    expect(waapi(attrappe)).toEqual(['.animate (Zeile 3): height']);
  });
});

describe('Selbsttest des Wächters an Attrappen: Erlaubnisliste in CSS und WAAPI', () => {
  const beide = (name: string) => [
    ...cssVerstoesse('test.css', `@keyframes fall { to { ${name}: 0; } }`),
    ...waapiVerstoesse('test.ts', `el.animate([{ '${name}': 0 }], 200);`),
  ];

  it.each(['font-size', 'line-height', 'border-width', 'gap', 'flex-basis', 'letter-spacing', 'zoom', 'aspect-ratio', 'block-size', 'color'])(
    'meldet %s auf beiden Wegen',
    (name) => {
      expect(beide(name).map((v) => v.eigenschaft)).toEqual([name, name]);
    },
  );

  it.each(['transform', 'translate', 'scale', 'rotate', 'opacity', 'stroke-dashoffset', 'clip-path', 'mask', '-webkit-mask-size', 'visibility'])(
    'übergeht %s auf beiden Wegen',
    (name) => {
      expect(beide(name)).toEqual([]);
    },
  );

  it('zählt Steuerangaben nicht als Eigenschaft (animation-timing-function; offset, easing, composite)', () => {
    expect(cssVerstoesse('test.css', '@keyframes fall { to { opacity: 1; animation-timing-function: linear; } }')).toEqual([]);
    expect(waapiVerstoesse('test.ts', "el.animate([{ clipPath: 'none', offset: 0, easing: 'linear', composite: 'add' }], 200);")).toEqual([]);
  });
});

import postcss, { type AtRule } from 'postcss';
import ts from 'typescript';

/**
 * Lesen der Eigenschaften, die Keyframes und Web Animations setzen. Nur für den Wächter `bewegung-eigenschaften.test.ts`,
 * der Geltung und Grenzen nennt; `postcss` und `typescript` gehören nicht in die Seite.
 */

/** Angaben, die den Ablauf steuern und nichts bewegen. In CSS heißt `offset` dagegen die Bahn eines Elements. */
const STEUERUNG_CSS = ['animation-timing-function'];
const STEUERUNG_WAAPI = ['offset', 'easing', 'composite'];

export interface Keyframe {
  name: string;
  eigenschaften: string[];
}

export interface Aufruf {
  /** Aufruf ohne weitere Argumente, etwa `fraeser.animate(bilder)`; erkennbar ohne Zeilennummer. */
  ausdruck: string;
  zeile: number;
  /** Eigenschaften im ersten Argument; `null`, wenn sie dort nicht vollständig als feste Schlüssel stehen. */
  eigenschaften: string[] | null;
}

/**
 * Name einer Eigenschaft in kleinen Buchstaben, kebab-case und ohne Herstellerpräfix. Eigene Eigenschaften (`--x`)
 * bleiben, wie sie sind: Was sich mit ihnen bewegt, zeigt erst ihre Verwendung.
 */
function eigenschaft(name: string): string {
  if (name.startsWith('--')) return name;
  return name
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .toLowerCase()
    .replace(/^-?(webkit|moz|ms|o)-/, '');
}

/** Alle `@keyframes`-Regeln eines Stylesheets mit den Eigenschaften, die sie setzen (At-Regeln darin als `@name`). */
export function keyframesIn(css: string): Keyframe[] {
  const regeln: AtRule[] = [];
  postcss.parse(css).walkAtRules(/^(-[a-z]+-)?keyframes$/i, (regel) => void regeln.push(regel));
  return regeln.map((regel) => {
    const namen = new Set<string>();
    regel.walk((knoten) => {
      if (knoten.type === 'decl') namen.add(eigenschaft(knoten.prop));
      if (knoten.type === 'atrule') namen.add(`@${knoten.name}`);
    });
    return { name: regel.params.replace(/["']/g, ''), eigenschaften: [...namen].filter((name) => !STEUERUNG_CSS.includes(name)) };
  });
}

/** Zahl aller `@…keyframes`-Vorkommen außerhalb von Kommentaren (Gegenzählung zu `keyframesIn`, ohne postcss). */
export function keyframeVorkommen(css: string): number {
  return css.replace(/\/\*[\s\S]*?\*\//g, '').match(/@[-\w]*keyframes/gi)?.length ?? 0;
}

function syntaxbaum(datei: string, text: string): ts.SourceFile {
  return ts.createSourceFile(datei, text, ts.ScriptTarget.Latest);
}

/** Alle Knoten eines Syntaxbaums, die `passt` erkennt, die Wurzel eingeschlossen. */
function knotenIn<T extends ts.Node>(wurzel: ts.Node, passt: (knoten: ts.Node) => knoten is T): T[] {
  const treffer: T[] = [];
  const besuchen = (knoten: ts.Node) => {
    if (passt(knoten)) treffer.push(knoten);
    ts.forEachChild(knoten, besuchen);
  };
  besuchen(wurzel);
  return treffer;
}

/** Fester Schlüssel eines Eintrags (`top: …`, `'top': …`); `null` bei `[name]: …`, `...rest`, `{ top }` und Methoden. */
function festerSchluessel(eintrag: ts.ObjectLiteralElementLike): string | null {
  if (!ts.isPropertyAssignment(eintrag)) return null;
  return ts.isIdentifier(eintrag.name) || ts.isStringLiteral(eintrag.name) ? eintrag.name.text : null;
}

/** Eigenschaften der Objektliterale ohne Steuerschlüssel; `null`, wenn nicht jeder Schlüssel fest ist oder keiner dasteht. */
function festeEigenschaften(objekte: readonly ts.Node[]): string[] | null {
  const schluessel = objekte.flatMap((objekt) => (ts.isObjectLiteralExpression(objekt) ? objekt.properties.map(festerSchluessel) : [null]));
  const feste = schluessel.filter((name) => name !== null);
  if (feste.length === 0 || feste.length < schluessel.length) return null;
  return [...new Set(feste.filter((name) => !STEUERUNG_WAAPI.includes(name)).map(eigenschaft))];
}

/** Jeder Aufruf der Methode `animate`, auch mit `?.` und mit Leerraum oder Kommentar vor der Klammer. */
export function waapiAufrufe(datei: string, text: string): Aufruf[] {
  if (!text.includes('animate')) return [];
  const baum = syntaxbaum(datei, text);
  return knotenIn(baum, ts.isCallExpression).flatMap(({ expression: ziel, arguments: argumente }) => {
    if (!ts.isPropertyAccessExpression(ziel) || ziel.name.text !== 'animate') return [];
    const bilder = argumente.at(0);
    const objekte = bilder && ts.isArrayLiteralExpression(bilder) ? bilder.elements : argumente.slice(0, 1);
    return {
      ausdruck: `${ziel.getText(baum)}(${bilder?.getText(baum) ?? ''})`.replace(/\s+/g, ' '),
      zeile: baum.getLineAndCharacterOfPosition(ziel.name.getStart(baum)).line + 1,
      eigenschaften: festeEigenschaften(objekte),
    };
  });
}

/** Eigenschaften aller Objektliterale in der Funktion `name` (`function name` oder `const name = …`). */
export function eigenschaftenDerFunktion(datei: string, text: string, name: string): string[] | null {
  const deklaration = (knoten: ts.Node): knoten is ts.FunctionDeclaration | ts.VariableDeclaration =>
    (ts.isFunctionDeclaration(knoten) || ts.isVariableDeclaration(knoten)) &&
    knoten.name !== undefined &&
    ts.isIdentifier(knoten.name) &&
    knoten.name.text === name;
  const funktionen = knotenIn(syntaxbaum(datei, text), deklaration);
  return festeEigenschaften(funktionen.flatMap((funktion) => knotenIn(funktion, ts.isObjectLiteralExpression)));
}

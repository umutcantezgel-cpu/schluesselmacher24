/**
 * Typen für den Pfad-Matcher, mit dem Next die `source` von Header-Regeln
 * auswertet (`next/dist/compiled/path-to-regexp`, ohne eigene Typen).
 * Nur der Teil, den `src/app/kopfzeilen.test.ts` braucht.
 */
declare module 'next/dist/compiled/path-to-regexp' {
  export function pathToRegexp(
    pfad: string,
    schluessel?: unknown[],
    optionen?: { strict?: boolean; sensitive?: boolean; delimiter?: string },
  ): RegExp;
}

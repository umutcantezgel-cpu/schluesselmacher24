'use client';

import { useSyncExternalStore } from 'react';

import { ButtonLink, type ButtonLinkProps } from '@/components/ui/button';
import { codeAnfragePfad } from '@/lib/wege/code-anfrage';
import { codeFuerAdresse } from './[slug]/code-uebernahme';

/*
 * „Code anfragen“ mit dem Code aus der Adresse (A-111, Folgepaket): Kommt jemand über den Code-Vorschlag der Suche
 * (`/schluessel-nach-code?code=C214`), belegt die Anfrage den Code vor. Wie die Codeliste liest der Knopf die Adresse
 * im Browser (kein useSearchParams), damit die Seite statisch bleibt; auf dem Server und ohne Code führt er zur
 * Anfrage ohne Vorbelegung.
 */

const nichtsZuAbonnieren = () => () => {};

function codeAusAdresse(): string {
  const wert = new URLSearchParams(window.location.search).get('code');
  return wert === null ? '' : (codeFuerAdresse(wert) ?? '');
}

export function CodeAnfrageKnopf(props: Omit<ButtonLinkProps, 'href'>) {
  const code = useSyncExternalStore(nichtsZuAbonnieren, codeAusAdresse, () => '');
  return <ButtonLink href={codeAnfragePfad({ code })} {...props} />;
}

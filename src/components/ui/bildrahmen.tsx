import { bildAusRegister } from '@/bilder/register';

import { BildAnsicht, type BildrahmenProps } from './bild-ansicht';

export { istFreisteller, SZENENFOTOS, type BildrahmenProps, type Bildverhaeltnis } from './bild-ansicht';

/*
 * Bildrahmen des Fusionslaufs (Dokument 07, Abschnitt 20; F3 Paket B6).
 * Vorrang: (1) Echtfoto `foto`, (2) Register-Bild zu `bildId`, (3) ruhiger Platzhalter im Seitenverhältnis.
 * Kein Rückfall auf Fach-Icons oder Generatorgrafiken.
 * Nur für den Server: Das Bildregister bleibt dort. Client-Bausteine nehmen `BildAnsicht`.
 */

export function Bildrahmen(props: BildrahmenProps) {
  return <BildAnsicht {...props} registerbild={props.bildId ? bildAusRegister(props.bildId) : undefined} />;
}

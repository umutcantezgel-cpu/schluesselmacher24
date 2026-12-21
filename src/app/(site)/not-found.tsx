import type { Metadata } from 'next';

import { NichtGefundenAnsicht } from './nicht-gefunden-ansicht';

/*
 * Bei notFound() löst Next die Metadaten aus Layout und dieser Datei auf, nicht die der Seite. Ohne eigene Angabe
 * standen dort der Standardtitel und das „index, follow“ des Layouts neben Nexts „noindex“ (A-194 Ü3). Metadaten
 * darf nur eine Serverkomponente exportieren (Next-Doku file-conventions/not-found.md, „Metadata“); die Ansicht
 * selbst bleibt Client-Komponente (nicht-gefunden-ansicht.tsx).
 */
export const metadata: Metadata = {
  title: 'Seite nicht gefunden',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return <NichtGefundenAnsicht />;
}

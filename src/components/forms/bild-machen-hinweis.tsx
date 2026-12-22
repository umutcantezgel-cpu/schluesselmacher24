import type { ReactNode } from 'react';

import { Alert } from '@/components/ui/alert';

/**
 * Warnkasten mit Ausrufezeichen vor den drei Schlüsselfotos (REQ-16), gleich im Bestellformular einer Codelinie und in
 * der Code-Anfrage. Er steht sichtbar im Fluss statt in einem Hover-Tooltip.
 */
export function BildMachenHinweis({ children }: { children?: ReactNode }) {
  return (
    <Alert tone="warning">
      <p>
        <strong>Bitte Bild machen:</strong> Mit drei Fotos prüfen wir, ob Code und Schlüssel zusammenpassen.
        {children && <> {children}</>}
      </p>
    </Alert>
  );
}

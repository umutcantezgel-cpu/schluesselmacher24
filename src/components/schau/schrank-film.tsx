'use client';

import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';

/**
 * Knopf zum Film des Schlüsselschranks (A-203): Er legt sich über die Seite, der Schlüssel dreht, die Türen gehen auf,
 * und die Seite steht wieder da. Eine Berührung oder Taste beendet ihn. Kann das Gerät den Film nicht zeigen, sagt es
 * ein Satz neben dem Knopf.
 */
export function SchrankFilm() {
  const [stand, setStand] = useState<'ruhe' | 'laedt' | 'aus'>('ruhe');
  const raeumeAuf = useRef<(() => void) | null>(null);
  useEffect(() => () => raeumeAuf.current?.(), []);

  const start = async () => {
    setStand('laedt');
    // Der Spieler kommt erst mit dem Knopfdruck (JS-Budget).
    const schrank = await import('@/lib/schau/schrank').catch(() => null);
    if (schrank) raeumeAuf.current = schrank.spieleSchrank((neu) => setStand(neu === 'aus' ? 'aus' : 'ruhe'));
    else setStand('aus');
  };

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <Button variant="secondary" size="lg" loading={stand === 'laedt'} onClick={start} className="w-full sm:w-auto">
        Schlüsselschrank öffnen
      </Button>
      <p role="status" className="text-small text-foreground-muted">
        {stand === 'aus' ? 'Dieser Film läuft auf Ihrem Gerät leider nicht.' : null}
      </p>
    </div>
  );
}

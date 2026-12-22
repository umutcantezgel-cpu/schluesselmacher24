'use client';

import { useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';

import { useCartStore } from '@/lib/store/cart';

/**
 * Position entfernen auf Warenkorbseite und Schublade (REQ-47): Mit der Position verschwindet auch der gedrückte Knopf.
 * Darum setzt `fokusSetzen` den Fokus danach auf die nächste Position (sonst die vorige, `null` beim leeren
 * Warenkorb), und `ansage` nennt Hilfsmitteln, was entfernt ist und wie viele Positionen bleiben. Die Ansage muss
 * stehen, bevor sich ihr Text ändert: immer rendern, auch bei leerem Warenkorb.
 */
export function usePositionEntfernen(fokusSetzen: (naechsteUid: string | null) => void): {
  entfernen: (uid: string, name: string) => void;
  ansage: ReactNode;
} {
  const [meldung, setMeldung] = useState({ text: '', lauf: 0 });

  function entfernen(uid: string, name: string) {
    const { items, remove } = useCartStore.getState();
    const stelle = items.findIndex((item) => item.uid === uid);
    if (stelle < 0) return;
    const naechste = items[stelle + 1] ?? items[stelle - 1];
    flushSync(() => {
      remove(uid);
      setMeldung(({ lauf }) => ({ text: `${name} entfernt. ${bestand(items.length - 1)}`, lauf: lauf + 1 }));
    });
    fokusSetzen(naechste?.uid ?? null);
  }

  return {
    entfernen,
    ansage: (
      <p role="status" className="sr-only">
        {/* Neuer Schlüssel je Lauf: Auch zweimal derselbe Satz wird angesagt. */}
        <span key={meldung.lauf}>{meldung.text}</span>
      </p>
    ),
  };
}

function bestand(anzahl: number): string {
  if (anzahl === 0) return 'Ihr Warenkorb ist leer.';
  return anzahl === 1 ? 'Noch eine Position im Warenkorb.' : `Noch ${anzahl} Positionen im Warenkorb.`;
}

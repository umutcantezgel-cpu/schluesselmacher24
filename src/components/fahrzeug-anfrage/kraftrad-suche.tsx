'use client';

import { useCallback, useState, type ReactNode } from 'react';

import type { KatalogEintrag } from '@/components/autoschluessel/fahrzeug-ziel';
import { FahrzeugNichtGefunden } from '@/components/fahrzeug-anfrage/nicht-gefunden';
import { FahrzeugWaehler } from '@/components/fahrzeug-auswahl/fahrzeug-waehler';
import { leereAngabe, type FahrzeugAngabe } from '@/lib/fahrzeuge/angabe';
import type { Erreichbarkeit } from '@/lib/types';

/** Satz des Blocks „Fahrzeug nicht gefunden?“ in der Kraftradsuche: Die freie Eingabe ist der erste Ausweg. */
export const KRAFTRAD_NICHT_GEFUNDEN = 'Ihr Fahrzeug ist nicht in der Liste? Tragen Sie Hersteller und Typ unten selbst ein. Oder rufen Sie uns an.';

/**
 * Fahrzeugwähler der Krafträder aus KBA FZ 2 (A-047, A-119) für Motorrad und Roller in der gemeinsamen Anfrage
 * (FA-KERN-02B): Suche mit „Alle Treffer zeigen“, Listen Hersteller → Modell und „Nicht in der Liste“. Ein Treffer
 * füllt Hersteller und Typ vor; beide Felder (`children`) bleiben frei änderbar. Der Katalog kommt erst beim
 * Einblenden. Unter Suche und Listen steht fest „Fahrzeug nicht gefunden?“. `nichtGefundenHref` ist `null`, wo die
 * Anfrage „nicht gefunden“ nicht passt (Roller: Sie verlangt immer einen Fahrzeugschein); dann bleiben freie
 * Eingabe und Telefon. Ohne `wert` hält die Suche die Angabe selbst und meldet nur Treffer über `onWahl`.
 */
export function KraftradSuche({
  wert,
  onAenderung,
  onWahl,
  telefon,
  erreichbarkeit,
  nichtGefundenHref,
  label = 'Motorrad suchen (freiwillig)',
  className,
  children,
}: {
  wert?: FahrzeugAngabe;
  onAenderung?: (angabe: FahrzeugAngabe, eintrag: KatalogEintrag | null) => void;
  onWahl?: (eintrag: KatalogEintrag) => void;
  telefon?: string;
  erreichbarkeit?: Erreichbarkeit;
  nichtGefundenHref?: string | null;
  label?: string;
  className?: string;
  children?: ReactNode;
}) {
  const [eigen, setEigen] = useState<FahrzeugAngabe>(() => leereAngabe('kraftrad'));
  const aktuell = wert ?? eigen;
  const aendern = useCallback(
    (angabe: FahrzeugAngabe, eintrag: KatalogEintrag | null) => {
      if (onAenderung) onAenderung(angabe, eintrag);
      else setEigen(angabe);
      if (eintrag && angabe.reiheId === eintrag.id) onWahl?.(eintrag);
    },
    [onAenderung, onWahl],
  );
  return (
    <FahrzeugWaehler
      klasse="kraftrad"
      wert={aktuell}
      onAenderung={aendern}
      suchLabel={label}
      freiHinweis="Nicht in der Liste? Tragen Sie Hersteller und Typ unten selbst ein."
      ausweg={<FahrzeugNichtGefunden telefon={telefon} erreichbarkeit={erreichbarkeit} href={nichtGefundenHref} satz={KRAFTRAD_NICHT_GEFUNDEN} />}
      className={className}
    >
      {children}
    </FahrzeugWaehler>
  );
}

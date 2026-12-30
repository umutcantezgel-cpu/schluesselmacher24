'use client';

import { useMemo } from 'react';

import { SYSTEM_GRENZEN, fuerModell, modellVon, neuerZylinder, schluesselText, startSchluessel, summeText } from '@/lib/zylindersystem/kern';
import type { SystemBestellung, SystemEinzelZylinder, ZylinderSystemDaten } from '@/lib/zylindersystem/typen';
import type { InfoHint } from '@/lib/types';
import type { HilfeKontakt } from '@/components/forms/hilfe-daten';

import { SystemAblauf, systemSchritte, useSystemFlow, type SystemAnsicht } from './ablauf';
import type { SystemAbschluss, SystemAnfrageDaten } from './anfrage-schritt';
import type { Sonderanfrage } from './mengen-dialog';
import { ModellWahl } from './modell-wahl';
import { SchluesselFeld } from './schluessel-feld';
import { ZylinderListe } from './zylinder-liste';

/*
 * Konfigurator Einzelschließung der Zylindersysteme (Pakete B28-PZ88-01, B28-MAGTEC-01): Jeder Zylinder hat
 * seine eigene Schließung, die Schlüssel gehören zum jeweiligen Zylinder. Übersicht, Warenkorb und Anfrage
 * übernimmt der gemeinsame Ablauf (`ablauf.tsx`).
 */

const SCHRITTE = systemSchritte({
  id: 'zylinder',
  short: 'Zylinder',
  title: 'Zylinder zusammenstellen',
  hint: 'Jeder Zylinder bekommt seine eigene Schließung. Bauform, Funktion, Maße, Stückzahl und Schlüssel legen Sie je Zylinder fest.',
});

interface EinzelStand {
  /** Kennung des Modells; fehlt bei Systemen ohne Modelle. */
  modell?: string;
  zylinder: SystemEinzelZylinder[];
  anfrage?: SystemAnfrageDaten;
}

const zuBestellung = ({ modell, zylinder }: EinzelStand): SystemBestellung => ({ ...(modell ? { modell } : {}), weg: 'einzel', zylinder });

export interface SystemKonfiguratorProps {
  daten: ZylinderSystemDaten;
  /** Erklärung zum Messen aus dem Zylinderkatalog. */
  messhilfe: InfoHint;
  hilfe?: HilfeKontakt;
  /** E-Mail und WhatsApp für mehr als 20 Zylinder (REQ-30). */
  sonderanfrage?: Sonderanfrage;
  ansicht: SystemAnsicht;
  abschluss: SystemAbschluss;
}

export function SystemEinzelKonfigurator({ daten: system, messhilfe, hilfe, sonderanfrage, ansicht, abschluss }: SystemKonfiguratorProps) {
  const initial = useMemo<EinzelStand>(
    () => ({ modell: modellVon(system, undefined)?.id, zylinder: [{ ...neuerZylinder(system, 'zylinder-1'), schluessel: startSchluessel(system.regeln) }] }),
    [system],
  );
  const flow = useSystemFlow<EinzelStand>({ daten: system, flowId: ansicht.flowId, schritte: SCHRITTE, initial, zuBestellung });
  const { modell, zylinder } = flow.data;
  const daten = useMemo(() => fuerModell(system, modell), [system, modell]);
  const bestellung = useMemo(() => zuBestellung({ modell, zylinder }), [modell, zylinder]);

  return (
    <SystemAblauf daten={daten} flow={flow} bestellung={bestellung} ansicht={ansicht} abschluss={abschluss} hilfe={hilfe}>
      {({ bloecke }, luecke) => (
        <div className="space-y-6">
          {modell && <ModellWahl daten={system} modell={modell} onChange={(wahl) => flow.set('modell', wahl)} />}
          <ZylinderListe
            daten={daten}
            weg="einzel"
            zylinder={zylinder}
            hoechstens={SYSTEM_GRENZEN.einzelZylinder}
            messhilfe={messhilfe}
            hilfe={hilfe}
            sonderanfrage={sonderanfrage}
            luecke={luecke}
            vervollstaendigen={(z) => ({ ...z, schluessel: startSchluessel(daten.regeln) })}
            betrag={(index) => summeText(bloecke[index])}
            zusatz={(index) => `Schlüssel: ${schluesselText('einzel', bloecke[index].schluessel)}`}
            felder={(z, titel, aendern) => (
              <div className="border-t border-border pt-5">
                <SchluesselFeld
                  regeln={daten.regeln}
                  weg="einzel"
                  schluessel={z.schluessel}
                  zylinder={z.menge}
                  titel={titel}
                  hinweis={daten.profil.schluesselHinweis}
                  onChange={(schluessel) => aendern({ ...z, schluessel })}
                />
              </div>
            )}
            onChange={(liste) => flow.set('zylinder', liste)}
          />
        </div>
      )}
    </SystemAblauf>
  );
}

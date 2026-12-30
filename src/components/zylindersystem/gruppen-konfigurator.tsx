'use client';

import { useCallback, useMemo } from 'react';
import Link from 'next/link';

import {
  SCHLIESSANLAGEN_ANFRAGE,
  SYSTEM_GRENZEN,
  fuerModell,
  modellVon,
  neuerZylinder,
  schluesselNachZylinderwechsel,
  startSchluessel,
  zylinderAnzahl,
} from '@/lib/zylindersystem/kern';
import type { SystemBestellung, SystemGruppe, SystemZylinder } from '@/lib/zylindersystem/typen';
import { Field } from '@/components/forms/field';
import { TextInput } from '@/components/forms/controls';

import { SystemAblauf, systemSchritte, useSystemFlow } from './ablauf';
import type { SystemAnfrageDaten } from './anfrage-schritt';
import type { SystemKonfiguratorProps } from './einzel-konfigurator';
import { ModellWahl } from './modell-wahl';
import { SchlossListe } from './schloss-liste';
import { SchluesselFeld } from './schluessel-feld';
import { postenBetrag } from './uebersicht';
import { ZylinderListe } from './zylinder-liste';

/*
 * Konfigurator mit gemeinsamem Schlüssel (Pakete B28-PZ88-01, B28-MAGTEC-01; bei BKS PZ 88 „Gleichschließung“, bei ABUS
 * Magtec „Sperrschließung“): Alle Zylinder schließen mit denselben Schlüsseln. Es gibt genau eine Schließung je
 * Zusammenstellung (REQ-29); Schlüssel, die nur einige Türen öffnen, gehören in eine Schließanlage. Die Daten tragen
 * weiter eine Liste `gruppen`, damit Warenkörbe und Vorgänge lesbar bleiben. Die enthaltenen Schlüssel folgen der
 * Zylinderzahl, die zusätzlichen bleiben.
 */

const SCHRITTE = systemSchritte({
  id: 'zylinder',
  short: 'Zylinder',
  title: 'Zylinder zusammenstellen',
  hint: 'Alle Zylinder hier schließen mit demselben Schlüssel. Sollen Türen getrennt bleiben, legen Sie dafür eine eigene Zusammenstellung an.',
});

interface GruppenStand {
  /** Kennung des Modells; fehlt bei Systemen ohne Modelle. */
  modell?: string;
  gruppen: SystemGruppe[];
  anfrage?: SystemAnfrageDaten;
}

export function SystemGruppenKonfigurator({ daten: system, messhilfe, hilfe, sonderanfrage, ansicht, abschluss }: SystemKonfiguratorProps) {
  const r = system.regeln;
  const initial = useMemo<GruppenStand>(
    () => ({
      modell: modellVon(system, undefined)?.id,
      gruppen: [{ uid: 'gruppe-1', name: '', schluessel: startSchluessel(system.regeln), zylinder: [neuerZylinder(system, 'zylinder-1')] }],
    }),
    [system],
  );
  // Die enthaltenen Schlüssel sind immer dabei: Ein Zwischenstand von vor dem 22.12.2026 zählt bei BKS PZ 88 noch drei für
  // alle Zylinder zusammen (E-01) und ließe sich sonst nicht abschicken.
  const zuBestellung = useCallback(
    (stand: GruppenStand): SystemBestellung & { weg: 'sperr' } => ({
      ...(stand.modell ? { modell: stand.modell } : {}),
      weg: 'sperr',
      gruppen: stand.gruppen.map((g) => ({ ...g, schluessel: Math.max(g.schluessel, startSchluessel(r, zylinderAnzahl(g.zylinder))) })),
    }),
    [r],
  );
  const flow = useSystemFlow<GruppenStand>({ daten: system, flowId: ansicht.flowId, schritte: SCHRITTE, initial, zuBestellung });
  const { modell, gruppen } = flow.data;
  const daten = useMemo(() => fuerModell(system, modell), [system, modell]);
  const bestellung = useMemo(() => zuBestellung({ modell, gruppen }), [modell, gruppen, zuBestellung]);
  const [gruppe] = bestellung.gruppen;
  const anzahl = zylinderAnzahl(gruppe.zylinder);

  const setze = (patch: Partial<SystemGruppe>) => flow.set('gruppen', [{ ...gruppe, ...patch }]);
  const setzeZylinder = (zylinder: SystemZylinder[]) =>
    setze({ zylinder, schluessel: schluesselNachZylinderwechsel(r, gruppe.schluessel, anzahl, zylinderAnzahl(zylinder)) });

  return (
    <SystemAblauf daten={daten} flow={flow} bestellung={bestellung} ansicht={ansicht} abschluss={abschluss} hilfe={hilfe}>
      {({ bloecke }, luecke) => (
        <div className="space-y-6">
          {modell && <ModellWahl daten={system} modell={modell} onChange={(wahl) => flow.set('modell', wahl)} />}
          <ZylinderListe
            daten={daten}
            weg="sperr"
            zylinder={gruppe.zylinder}
            hoechstens={SYSTEM_GRENZEN.zylinderJeGruppe}
            messhilfe={messhilfe}
            hilfe={hilfe}
            sonderanfrage={sonderanfrage}
            luecke={luecke}
            vervollstaendigen={(z) => z}
            betrag={(index) => postenBetrag(bloecke[0].posten[index])}
            onChange={setzeZylinder}
          />

          <SchlossListe daten={daten} modell={modell} schloesser={gruppe.schloesser ?? []} onChange={(schloesser) => setze({ schloesser })} />

          <div className="space-y-6 rounded-karte bg-surface-muted p-5 sm:p-6">
            <SchluesselFeld
              regeln={r}
              weg="sperr"
              schluessel={gruppe.schluessel}
              zylinder={anzahl}
              hinweis={daten.profil.schluesselHinweis}
              onChange={(schluessel) => setze({ schluessel })}
            />
            {daten.profil.karteHinweis && <p className="text-small leading-relaxed text-foreground-muted">{daten.profil.karteHinweis}</p>}
            <Field label="Name der Schließung (freiwillig)" hint="Zum Beispiel „Haus“ oder „Gartenhaus“.">
              {({ id, describedBy }) => (
                <TextInput
                  id={id}
                  aria-describedby={describedBy}
                  value={gruppe.name}
                  maxLength={SYSTEM_GRENZEN.gruppenZeichen}
                  autoComplete="off"
                  onChange={(event) => setze({ name: event.target.value })}
                />
              )}
            </Field>
          </div>

          <p className="text-small leading-relaxed text-foreground-muted">
            Brauchen Sie Schlüssel, die nur einige Türen öffnen? Das ist eine{' '}
            <Link href={SCHLIESSANLAGEN_ANFRAGE} className="font-semibold text-accent underline">
              Schließanlage
            </Link>
            .
          </p>
        </div>
      )}
    </SystemAblauf>
  );
}

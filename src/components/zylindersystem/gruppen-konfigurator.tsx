'use client';

import { useCallback, useMemo } from 'react';
import Link from 'next/link';

import {
  SCHLIESSANLAGEN_ANFRAGE,
  SYSTEM_GRENZEN,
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
  gruppen: SystemGruppe[];
  anfrage?: SystemAnfrageDaten;
}

export function SystemGruppenKonfigurator({ daten, messhilfe, hilfe, sonderanfrage, ansicht, abschluss }: SystemKonfiguratorProps) {
  const r = daten.regeln;
  const initial = useMemo<GruppenStand>(
    () => ({ gruppen: [{ uid: 'gruppe-1', name: '', schluessel: startSchluessel(daten.regeln), zylinder: [neuerZylinder(daten, 'zylinder-1')] }] }),
    [daten],
  );
  // Die enthaltenen Schlüssel sind immer dabei: Ein Zwischenstand von vor dem 22.12.2026 zählt bei BKS PZ 88 noch drei für
  // alle Zylinder zusammen (E-01) und ließe sich sonst nicht abschicken.
  const zuBestellung = useCallback(
    (stand: GruppenStand): SystemBestellung & { weg: 'sperr' } => ({
      weg: 'sperr',
      gruppen: stand.gruppen.map((g) => ({ ...g, schluessel: Math.max(g.schluessel, startSchluessel(r, zylinderAnzahl(g.zylinder))) })),
    }),
    [r],
  );
  const flow = useSystemFlow<GruppenStand>({ daten, flowId: ansicht.flowId, schritte: SCHRITTE, initial, zuBestellung });
  const { gruppen } = flow.data;
  const bestellung = useMemo(() => zuBestellung({ gruppen }), [gruppen, zuBestellung]);
  const [gruppe] = bestellung.gruppen;
  const anzahl = zylinderAnzahl(gruppe.zylinder);

  const setze = (patch: Partial<SystemGruppe>) => flow.set('gruppen', [{ ...gruppe, ...patch }]);
  const setzeZylinder = (zylinder: SystemZylinder[]) =>
    setze({ zylinder, schluessel: schluesselNachZylinderwechsel(r, gruppe.schluessel, anzahl, zylinderAnzahl(zylinder)) });

  return (
    <SystemAblauf daten={daten} flow={flow} bestellung={bestellung} ansicht={ansicht} abschluss={abschluss} hilfe={hilfe}>
      {({ bloecke }, luecke) => (
        <div className="space-y-6">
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

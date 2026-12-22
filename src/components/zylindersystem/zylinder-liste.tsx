'use client';

import { useRef, useState, type ReactNode } from 'react';

import { mitAusfuehrung, neueUid, neuerZylinder, zylinderAnzahl, zylinderTitel } from '@/lib/zylindersystem/kern';
import { massFehlt } from '@/lib/zylindersystem/masse';
import { auswahlZeilen } from '@/lib/zylindersystem/mengen-nachricht';
import type { SystemWeg, SystemZylinder, ZylinderSystemDaten } from '@/lib/zylindersystem/typen';
import type { InfoHint } from '@/lib/types';
import type { HilfeKontakt } from '@/components/forms/hilfe-daten';
import { Button } from '@/components/ui/button';
import { GlyphPlus } from '@/components/visual/glyphen/plus';

import { MengenDialog, MengenHinweis, type MengenAnlass, type Sonderanfrage } from './mengen-dialog';
import { ZylinderEditor } from './zylinder-editor';
import { ZylinderZeile } from './zylinder-zeile';

/*
 * Zylinder einer Zusammenstellung (REQ-29, REQ-30), in beiden Wegen gleich: einer ist zum Bearbeiten offen, die übrigen
 * stehen als Zeile. Über der Höchstzahl endet nichts still: Der Knopf und das Mengenfeld öffnen den Dialog mit dem Weg
 * ins persönliche Angebot, danach steht derselbe Hinweis unter dem Feld. „Weiter“ mit einer Maßlücke öffnet den
 * Zylinder, dem das Maß fehlt.
 */

export interface ZylinderListeProps<T extends SystemZylinder> {
  daten: ZylinderSystemDaten;
  weg: SystemWeg;
  zylinder: T[];
  /** Höchste Zahl aller Zylinder zusammen. */
  hoechstens: number;
  messhilfe: InfoHint;
  hilfe?: HilfeKontakt;
  sonderanfrage?: Sonderanfrage;
  /** Zählt, wie oft „Weiter“ mit einer Maßlücke gedrückt wurde (`SystemAblauf`). */
  luecke: number;
  /** Macht aus einem Zylinder mit Ausführung und Maßen einen dieses Wegs (Einzelschließung: mit Schlüsseln). */
  vervollstaendigen: (zylinder: SystemZylinder) => T;
  /** Betrag eines Zylinders zum Anzeigen, auch „Preis auf Anfrage“. */
  betrag: (index: number) => string;
  /** Zusatz in der kompakten Zeile, etwa die Schlüssel der Einzelschließung. */
  zusatz?: (index: number) => string | undefined;
  /** Weitere Felder im offenen Zylinder. */
  felder?: (zylinder: T, titel: string, aendern: (zylinder: T) => void) => ReactNode;
  onChange: (zylinder: T[]) => void;
}

export function ZylinderListe<T extends SystemZylinder>({
  daten,
  weg,
  zylinder: liste,
  hoechstens,
  messhilfe,
  hilfe,
  sonderanfrage,
  luecke,
  vervollstaendigen,
  betrag,
  zusatz,
  felder,
  onChange,
}: ZylinderListeProps<T>) {
  // Aufgeklappter Zylinder: `undefined` = Vorgabe (ein einziger Zylinder ist offen), `null` = keiner.
  const [offen, setOffen] = useState<string | null | undefined>(undefined);
  const [fokus, setFokus] = useState<string | null>(null);
  const [anlass, setAnlass] = useState<MengenAnlass | null>(null);
  const hinzufuegenKnopf = useRef<HTMLButtonElement>(null);
  const aufgeklappt = offen === undefined ? (liste.length === 1 ? liste[0].uid : null) : offen;
  const anzahl = zylinderAnzahl(liste);
  const voll = anzahl >= hoechstens;
  const mengen = { name: daten.name, hoechstens, kontakt: sonderanfrage, auswahl: auswahlZeilen(daten, liste) };
  // Im Dialog zählt die gewünschte Zahl, nicht die, auf der das Feld jetzt steht.
  const gewuenscht = liste.map((z) => (z.uid === anlass?.uid ? { ...z, menge: anlass.wunsch ?? z.menge } : z));

  // „Weiter“ mit einer Lücke: den betroffenen Zylinder öffnen, seine Maßfelder nehmen den Fokus. Nach dem nächsten
  // Öffnen von Hand gilt die Meldung nicht mehr.
  const [gemeldet, setGemeldet] = useState<{ uid: string; nr: number } | null>(null);
  const [gesehen, setGesehen] = useState(luecke);
  if (gesehen !== luecke) {
    setGesehen(luecke);
    const offenesMass = liste.find(massFehlt);
    if (offenesMass) {
      setGemeldet({ uid: offenesMass.uid, nr: luecke });
      setOffen(offenesMass.uid);
      setFokus(null);
    }
  }

  function oeffnen(uid: string) {
    setGemeldet(null);
    setOffen(uid);
    setFokus(uid);
  }

  function aendern(neu: T) {
    onChange(liste.map((z) => (z.uid === neu.uid ? neu : z)));
  }

  function hinzufuegen() {
    if (voll) {
      setAnlass({});
      return;
    }
    const uid = neueUid('zylinder', liste.map((z) => z.uid));
    // Der neue Zylinder übernimmt Ausführung und Maße des letzten; das spart Klicks bei gleichen Türen.
    const letzter = liste[liste.length - 1];
    const basis = neuerZylinder(daten, uid);
    const neu = letzter ? mitAusfuehrung(daten, { ...basis, aussenMm: letzter.aussenMm, innenMm: letzter.innenMm }, letzter.ausfuehrung) : basis;
    onChange([...liste, vervollstaendigen(neu)]);
    oeffnen(uid);
  }

  // „Fertig“ und „Entfernen“ verschwinden mit dem Klick: Der Fokus geht auf den nächsten sinnvollen Knopf.
  function schliessen() {
    setOffen(null);
    hinzufuegenKnopf.current?.focus({ preventScroll: true });
  }

  function entfernen(uid: string) {
    onChange(liste.filter((z) => z.uid !== uid));
    if (aufgeklappt === uid) setOffen(null);
    hinzufuegenKnopf.current?.focus({ preventScroll: true });
  }

  return (
    <div>
      <div className="space-y-4">
        <ul className="space-y-4">
          {liste.map((z, index) => {
            const titel = zylinderTitel(z, index);
            const maxMenge = hoechstens - (anzahl - z.menge);
            const loeschen = liste.length > 1 ? () => entfernen(z.uid) : undefined;
            // Ohne Maß rechnet der Ablauf mit den kleinsten: „ab 34,90 €“.
            const preis = massFehlt(z) && /^\d/.test(betrag(index)) ? `ab ${betrag(index)}` : betrag(index);
            return (
              <li key={z.uid}>
                {aufgeklappt === z.uid ? (
                  <ZylinderEditor
                    daten={daten}
                    weg={weg}
                    zylinder={z}
                    titel={titel}
                    maxMenge={maxMenge}
                    messhilfe={messhilfe}
                    hilfe={hilfe}
                    fokus={fokus === z.uid}
                    gemeldet={gemeldet?.uid === z.uid ? gemeldet.nr : 0}
                    onChange={aendern}
                    onUeberMax={(wunsch) => setAnlass({ uid: z.uid, wunsch, gesetzt: Math.max(1, maxMenge) })}
                    mengenHinweis={voll && <MengenHinweis {...mengen} />}
                    onFertig={schliessen}
                    onEntfernen={loeschen}
                    zwischensumme={preis}
                  >
                    {felder?.(z, titel, aendern)}
                  </ZylinderEditor>
                ) : (
                  <ZylinderZeile
                    daten={daten}
                    zylinder={z}
                    titel={titel}
                    zusatz={zusatz?.(index)}
                    betrag={preis}
                    onBearbeiten={() => oeffnen(z.uid)}
                    onEntfernen={loeschen}
                  />
                )}
              </li>
            );
          })}
        </ul>

        <Button ref={hinzufuegenKnopf} variant="outline" size="lg" fullWidth onClick={hinzufuegen}>
          <GlyphPlus size={18} />
          Weiteren Zylinder hinzufügen
        </Button>
        <p className="text-small leading-relaxed text-foreground-muted">
          Bisher {anzahl} von höchstens {hoechstens} Zylindern je Zusammenstellung. Der neue Zylinder übernimmt Ausführung
          und Maße des letzten; Sie können alles ändern.
        </p>
        {voll && !aufgeklappt && <MengenHinweis {...mengen} />}
      </div>
      {/* Außerhalb der Liste: Ihr Zeilenabstand verschöbe sonst den mittig stehenden Dialog. */}
      <MengenDialog anlass={anlass} beiSchliessen={() => setAnlass(null)} {...mengen} auswahl={auswahlZeilen(daten, gewuenscht)} />
    </div>
  );
}

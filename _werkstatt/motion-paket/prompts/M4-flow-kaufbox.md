# M4 · Morphing-UI in Shop, Konfigurator & Warenkorb

## Ziel & Ergebnis
Alle Kauf- und Konfigurationsabläufe fühlen sich flüssig und mechanisch vernetzt an: `SchrittPillen` bekommt einen flüssig gleitenden `layoutId`-Indikator (`#002`), `FlowShell` wechselt Schritte mit richtungsabhängiger Feder-Animation + laufender `NumberRoll`-Summe, `OptionCard` rastet taktil ein, `Kaufbox` und `MengenWaehler` animieren Zähler und den „In den Warenkorb“-Button mit morphing Lade-/Bestätigungs-Zustand (`#002`), und `WarenkorbSchublade` gleitet samt gestaffelten Artikelzeilen elastisch ein.

## Betroffene Dateien
- `src/components/ui/schritt-pillen.tsx` *(anpassen)*
- `src/components/flow/flow-shell.tsx` *(anpassen)*
- `src/components/forms/option-card.tsx` *(anpassen)*
- `src/components/shop/kaufbox.tsx` *(anpassen)*
- `src/components/shop/mengen-waehler.tsx` *(anpassen)*
- `src/components/warenkorb/warenkorb-schublade.tsx` *(anpassen)*

## Wiederverwertete Prompt-Motion-Techniken
- `#002`, `#105`: Single-Shape-Morphing (Button → kurzer Lade-/Check-Puls), Two-Edge-Liquid-Indikator in Tabs/Schritten.
- `#029`, `#030`: Ziffern-Walze & präziser Spring-Einrast-Punkt.
- `#014`, `#112`: Kontinuierliche Flow-Dramaturgie ohne harte Sprünge; echte Zustände und Preise bleiben unverändert.

## Direkt ausführbarer Prompt (Copy & Paste)

```text
Führe Rapid-Prototyping-Sprint M4 (Morphing-UI in Shop, Konfigurator & Warenkorb) direkt aus. Keine Varianten, keine Gegenprüfung.

BESTAND LESEN
Lies zuerst:
- src/components/ui/schritt-pillen.tsx
- src/components/flow/flow-shell.tsx
- src/components/forms/option-card.tsx
- src/components/shop/kaufbox.tsx
- src/components/shop/mengen-waehler.tsx
- src/components/warenkorb/warenkorb-schublade.tsx

AUFGABE
1. `src/components/ui/schritt-pillen.tsx`:
   - Wenn `SchrittPillen` einen aktiven Schritt hervorhebt (oder als interaktive Leiste in `FlowShell` genutzt wird), ergänze eine weich gleitende aktive Hintergrund-/Akzent-Markierung mit `framer-motion` `layoutId` und `SM24_SPRINGS.glide` + Einflug-Stagger (`SM24_CADENCE.micro`) beim Eintritt.

2. `src/components/flow/flow-shell.tsx`:
   - Wickle den aktuellen Schritt-Inhalt in `<AnimatePresence mode="wait" initial={false}>` mit richtungsabhängigem `x`-Slide (`±16px`, `opacity: 0 -> 1`, `SM24_SPRINGS.glide`, `motion.div key={flow.stepIndex}`).
   - Animierte Fortschrittsleiste oben: sanfte Breitenänderung via `motion.div` `scaleX` (`originX: 0`, `SM24_SPRINGS.glide`).
   - Laufende `summe`: wenn `summe.wert` eine Zahl/Betrag enthält, sanfter Puls / `AnimatePresence`-Slide beim Preiswechsel.

3. `src/components/forms/option-card.tsx`:
   - Taktiles Einrasten bei Auswahl (`whileTap={{ scale: 0.985 }}`, Check-Icon poppt mit `SM24_SPRINGS.snappy` rein).

4. `src/components/shop/mengen-waehler.tsx` & `src/components/shop/kaufbox.tsx`:
   - In `MengenWaehler`: Die angezeigte Zahl animiert per `<AnimatePresence mode="popLayout">` vertikal (`±10px`) wie eine mechanische Walze beim Hoch-/Runterzählen; Plus/Minus-Knöpfe federn mit `whileTap={{ scale: 0.92 }}`.
   - In `Kaufbox`: Der Preisbereich und die Verfügbarkeitszeile erhalten einen sanften Auftritt; der Slot für den Hauptknopf sitzt in `<MagneticSlot>` (Desktop).

5. `src/components/warenkorb/warenkorb-schublade.tsx`:
   - Backdrop-Fade (`opacity: 0 -> 1`, `200ms`) + elastisches Panel von rechts (`x: '100%' -> 0%`, `SM24_SPRINGS.glide`).
   - Warenkorb-Positionen darin erscheinen gestaffelt (`SM24_CADENCE.micro`) und verschwinden beim Entfernen weich mit `layout` + `opacity: 0, height: 0` (`AnimatePresence`).

ABNAHME
- `npm run typecheck && npm run build` grün.
- Alle Warenkorb-/Flow-Funktionen, Preise und Pflichthinweise (`PreisHinweis`) bleiben exakt erhalten.
- Commit als `M4: Morphing-UI in Konfigurator, Kaufbox und Warenkorb-Schublade`.
```

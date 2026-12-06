# Logo-Entwurf „Der Schlüsselmacher“ · 06.12.2026

Prototyp für ein neues Logo. Die Figur ist eine eigene: ein freundlicher Schlüsselmacher mit Schiebermütze, runder Brille, weißem Bart und Arbeitsschürze. Er hält einen Schlüssel hoch, der aus dem Rahmen ragt. Er ist bewusst gezeichnet, nicht fotorealistisch, und in den Farben von SM24 gehalten: Marke #123780, Handlung #C04606, Ink #0F1E36.

**Status:** Entwurf zur Entscheidung durch den Inhaber. Die Seite zeigt weiter das alte Logo (G9), bis der Inhaber freigibt. Die Figur ist frei erfunden und hat keinen Bezug zu einem Film oder einer realen Person (R12).

| Datei | Inhalt |
|---|---|
| `emblem.svg` | Emblem: Figur im blauen Kreis, Schlüssel bricht aus dem Rahmen |
| `lockup-hell.svg`, `lockup-dunkel.svg` | Wort-Bild-Marke für hellen und dunklen Grund |
| `bildzeichen.svg` | vereinfachtes Zeichen (nur Schlüssel) für Favicon und App-Symbol ab 16 px |
| `vorschau.png`, `vorschau.html` | alle Fassungen auf einen Blick, mit Attrappe des Seitenkopfs |

## Vor einem Einsatz

1. Den Schriftzug in Pfade umwandeln. Er ist im Entwurf noch Text in IBM Plex Sans 700, mit Ausweichschrift.
2. Im Seitenkopf das Emblem mit Schriftzug ohne Unterzeile verwenden. Die Unterzeile ist unter 32 px Höhe nicht lesbar.
3. Eine einfarbige Fassung ergänzen (Stempel, Rechnung, Fahrzeugbeschriftung) und ein Favicon-Set aus `bildzeichen.svg` erzeugen (16, 32, 180, 192, 512 px).
4. Nach Freigabe über die Token einbauen: `--wortmarke-24` und das Logo-Element im Kopf (A-092-08). Die Tests dazu fachlich nachziehen.

## Hochwertige Fassung mit Gemini (Schwarz-Weiß-Porträt)

Neue Richtung vom 06.12.2026: nur das Gesicht frontal mit Blick in die Kamera, daneben die rechte Hand (im Bild links), die den Schlüssel zeigt. Schwarz-Weiß, kontrastreich und dramatisch gezeichnet, nicht fotorealistisch. Die Figur bleibt die eigene (Schiebermütze, runde Brille, weißer Bart), ohne Film- oder Personenbezug. Vorlage für den Aufbau ist `portraet-referenz.svg`.

Anleitung in `gemini/00-START.md`:
- zwei eigene Referenzbilder in `gemini/referenz/`: Aufbau in Schwarz-Weiß und Pose als Skizze;
- vier JSON-Prompts in `gemini/prompts/`: LG-01 Emblem gezeichnet, LG-02 Emblem zweifarbig zum Vektorisieren, LG-03 Porträt freigestellt, LG-04 Bildzeichen Hand mit Schlüssel.

# Erklärtexte pflegen: Schließanlagen und elektronischer Zutritt

Diese Anleitung ist für das Team im Adminbereich unter `/admin`. Sie zeigt, wo die Erklärtexte der Seiten „Schließanlagen“ und „Elektronische Zutrittslösungen“ stehen und wie Sie sie ändern. Dafür braucht es keinen Entwickler.

## 1. Wo die Texte stehen

1. Links unter **Inhalte** auf **Erklärtexte Schließanlagen und Zutritt** klicken.
2. Oben gibt es zwei Reiter:
   - **Schließsysteme**: fünf Einträge zu Gleichschließung, Zentralschlossanlage, Hauptschlüsselanlage, Generalhauptschlüsselanlage und erweiterbarer Anlage. Die Seite „Schließanlagen“ (`/schliessanlagen`) zeigt seit Dezember 2026 nur Hauptschlüsselanlage (HS), Generalhauptschlüsselanlage (GHS) und erweiterbare Anlage. Die Texte zu Gleichschließung und Zentralschlossanlage bleiben gespeichert, erscheinen dort aber nicht mehr.
   - **Zutrittsbausteine**: die elf Bausteine der Seite „Elektronische Zutrittslösungen“ (`/elektronische-zutrittsloesungen`).
3. Jeder Eintrag beginnt mit dem Feld **System** oder **Baustein**. Es sagt, zu welchem Teil der Seite der Text gehört.

Je System pflegen Sie:

| Feld | Wo es auf der Seite steht |
| --- | --- |
| **Name** | Überschrift im Reiter, in der Vergleichstabelle und auf den Karten darunter. Die Abkürzung in Klammern, etwa „(HS)“, ergänzt die Seite selbst. |
| **Erklärung** | Text unter dem Namen. |
| **Geeignet für** | Zeile „Geeignet für“ unter den Stichpunkten. |
| **Wer öffnet was**, **Typisch für**, **Erweiterbar** | Spalten der Vergleichstabelle. Beginnt „Erweiterbar“ mit „Ja“ oder „Begrenzt“, hebt die Seite dieses Wort hervor. |
| **Infokasten: Titel** und **Infokasten: Text** | Erklärung hinter dem Info-Symbol (i) neben dem Namen. |
| **Stichpunkte** | Kurze Merkpunkte mit Haken, je Zeile einer. |

Je Baustein pflegen Sie **Titel**, **Text** und **Stichpunkte**.

## 2. Text ändern

1. Den Eintrag öffnen, den Text im Feld ändern.
2. Oben rechts auf **Speichern** klicken.
3. Die Seite zeigt den neuen Text nach kurzer Zeit.

Schreiben Sie kurz und in einfachen Worten, ohne Gedankenstriche. Ein langer Text bricht auf der Seite um; er sprengt das Layout nicht. Sehr lange zusammengesetzte Wörter lassen sich auf dem Telefon schlechter lesen, teilen Sie sie lieber.

## 3. Was „leer“ bedeutet

- **Leer lassen heißt: der Standardtext gilt.** Ein leeres Feld löscht nichts. Die Seite zeigt dann den eingebauten Text, also den Wortlaut, mit dem die Seite gestartet ist. Ein Feld nur mit Leerzeichen zählt als leer.
- **Stichpunkte:** Leere Zeilen fallen weg. Entfernen Sie alle Stichpunkte, zeigt die Seite die eingebauten Stichpunkte.
- **Ganzer Eintrag entfernt:** Dann zeigt die Seite für dieses System oder diesen Baustein alle eingebauten Texte. Der Eintrag kommt beim nächsten Update nicht von selbst zurück. Wollen Sie ihn wieder pflegen, legen Sie ihn mit **System hinzufügen** oder **Baustein hinzufügen** unter der Liste neu an und wählen das System oder den Baustein aus.

Spätere Verbesserungen am eingebauten Text erreichen nur Felder, die Sie nie geändert haben. Was Sie geändert oder geleert haben, bleibt so, wie Sie es gespeichert haben.

## 4. Was nicht pflegbar ist und warum

- **Neue Systeme oder Bausteine** legt nur der Entwickler an. Die Auswahl im Feld **System** oder **Baustein** kennt nur die vorhandenen. Jedes System und jeden Baustein gibt es nur einmal; einen doppelten Eintrag lehnt die Seite beim Speichern mit einer Meldung ab.
- **Reihenfolge, Auswahl der gezeigten Systeme, Abkürzungen (HS, GHS), Zeichnungen und Symbole** stehen fest auf der Seite. Sie hängen an den Zeichnungen des Schließplans und am Konfigurator. Umsortieren im Admin hat deshalb keine Wirkung und ist ausgeschaltet.
- **Die Kürzel im Schließplan** (GHS, HGS, HS, ES) gehören zur Zeichnung und bleiben, auch wenn Sie den Namen ändern. Die zwei Knöpfe darüber übernehmen den gepflegten Namen.
- **Andere Texte der beiden Seiten:** Überschrift, Einleitung und häufige Fragen stehen unter **Inhalte** → **Seitentexte**. Die Entscheidungshilfe „Mechanisch, elektronisch oder beides“, die Systeme von BKS mit ihren Herstellerangaben, die Objektseiten und der Hinweis zur Protokollierung bleiben im Code.
- **Konfiguratoren:** Auswahl, Fragen und Hinweise der Konfiguratoren hängen an Preis- und Empfehlungslogik und sind hier nicht pflegbar.

## 5. Was nicht in diese Texte gehört

- **Keine Preise**, auch keine Spannen oder „ab“-Preise. Preise stehen im Shop oder im Angebot.
- **Keine Zusagen zu Normen**, etwa zu einer Schutzklasse oder einer DIN-Norm, die wir nicht für genau diese Anlage belegt haben.
- **Keine Herstellerversprechen**, etwa zu Laufzeit, Sicherheit oder Funktionen eines bestimmten Produkts.
- Bitte nur schreiben, was stimmt und was wir selbst wissen.

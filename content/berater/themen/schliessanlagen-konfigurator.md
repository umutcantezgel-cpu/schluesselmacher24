---
titel: Projektkonfigurator Schließanlage
stufe: 2
link: /schliessanlagen/konfigurator
stichworte: schließanlage konfigurator, schließanlage projekt erfassen, schließanlage anfragen, schließanlage planen lassen, hauptschlüssel, werksprofil, schließplan pdf, schließanlage projektbericht, reserven schließplan, lieferzeit schließanlage, schließanlage erfassen, schließanlage online planen
---

## Was der Projektkonfigurator erfasst
<!-- quelle: src/app/(site)/schliessanlagen/konfigurator/schritte/liste.ts -->
Der Konfigurator führt Schritt für Schritt durch das Projekt: Auftraggeber und gewünschte Marke, Objekt und Standort, bestehende Anlage, Erweiterung, Türen, Schlüssel, Unterlagen, Service sowie Kontakt. Grobe Zahlen genügen, Sie können später noch korrigieren. Vor dem Absenden sehen Sie Ihren Schließplan als Tabelle und können ihn als PDF herunterladen. Nach dem Absenden bekommen Sie ihn auch mit der Eingangsbestätigung per E-Mail. Am Ende steht eine Zusammenfassung, die wir als Projektbericht übernehmen. Ihr Zwischenstand bleibt in diesem Browser erhalten.

## Bereiche und Liegenschaft
<!-- quelle: src/app/(site)/schliessanlagen/konfigurator/schritte/kundentyp-objekt.tsx -->
Ein Bereich ist ein Teil des Objekts, der zusammengehört, zum Beispiel Wohnung, Etage, Abteilung, Werkstatt, Lager oder Außenanlage. Eine Liegenschaft ist ein Grundstück mit allem, was darauf steht. Ein Einfamilienhaus mit Garage ist eine Liegenschaft, zwei Häuser an verschiedenen Adressen sind zwei. Bei einem Mehrfamilienhaus geben Sie die Zahl der Wohnungen an, dann trägt der Konfigurator Haustür, Keller und Wohnungen auf Wunsch für Sie ein.

## Türen, Bauform und Maß
<!-- quelle: src/app/(site)/schliessanlagen/konfigurator/schritte/tueren.tsx -->
Jede Tür bekommt eine Zeile mit Bezeichnung, Bauform, Maß außen und Maß innen. Bauform und Maß wählen Sie aus einer Liste, auch ein Vorhangschloss ist dabei. Beides darf offen bleiben, wir prüfen jedes Maß vor dem Angebot. Beim Doppelzylinder können Sie die Not- und Gefahrenfunktion wählen: Sie können dann von außen aufschließen, auch wenn innen ein Schlüssel steckt.

## Übergeordneter Schlüssel
<!-- quelle: src/app/(site)/schliessanlagen/konfigurator/schritte/berechtigungen.tsx -->
In einer Schließanlage gibt es einen übergeordneten Schlüssel, der alle Türen öffnet, oft bei Leitung, Haustechnik oder Verwaltung. Eine Anlage mit einem solchen Schlüssel heißt Hauptschlüsselanlage (HS). Im Konfigurator ist er schon angelegt. Soll er eine Tür nicht öffnen, nehmen Sie den Haken weg. Für jede Gruppe legen Sie einen eigenen Schlüssel an, etwa „Büro“, „Reinigung“ oder „Wohnung 1“, und haken an, welche Türen er öffnet. Namen von Personen brauchen wir nicht. Sollen alle Schlüssel alle Türen öffnen, genügen gleichschließende Zylinder.

## Anzahl der Schlüssel
<!-- quelle: src/app/(site)/schliessanlagen/konfigurator/schritte/berechtigungen.tsx -->
Zu jedem Schlüssel tragen Sie ein, wie viele Exemplare Sie brauchen. Rechnen Sie Ersatzschlüssel und Vertretungen ein, denn eine spätere Nachbestellung ist möglich, aber aufwendiger als die Fertigung in einem Zug.

## Marke der neuen Anlage
<!-- quelle: src/app/(site)/schliessanlagen/konfigurator/schritte/kundentyp-objekt.tsx -->
Mechanische Schließanlagen planen wir mit Systemen von BKS und ABUS. Andere Hersteller oder Sonderlösungen gibt es auf Anfrage. Dafür wählen Sie „Noch offen“ und nennen Ihren Wunsch in den Hinweisen im Schritt Service.

## Werksprofil, Sicherungskarte und Lieferzeit
<!-- quelle: src/lib/projektanfrage/schliessanlage-daten.ts -->
Ihre Anlage liefern wir zurzeit im Werksprofil des Herstellers, ein Eigenprofil bieten wir derzeit nicht an. Bei Schlüsselverlust ist ein Ersatz der Schließung auf Anfrage möglich. Die Sicherungskarte ist bei Ihrer Schließanlage inklusive. Die Lieferzeit liegt in der Regel bei 2 bis 4 Wochen. Sie hängt von System, Größe der Anlage, Saison und Auslastung ab. Verbindlich nennen wir sie mit dem Angebot.

## Erweiterung der Anlage
<!-- quelle: src/app/(site)/schliessanlagen/konfigurator/schritte/bestand-erweiterung.tsx -->
Die Schließanlage kann immer nach System bis zu einem gewissen Grad erweitert werden. Wissen wir schon jetzt, was Sie vorhaben, planen wir passende Reserven ein.

## Unterlagen
<!-- quelle: src/app/(site)/schliessanlagen/konfigurator/schritte/unterlagen-service.tsx -->
Hilfreich sind Grundrisse mit eingezeichneten Türen, vorhandene Türlisten und bestehende Schließpläne. Eine Handskizze genügt. Alles ist freiwillig, jede Unterlage spart eine Rückfrage. Bei einer vorhandenen Anlage hilft auch die Sicherungskarte.

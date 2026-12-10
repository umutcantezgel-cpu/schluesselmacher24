---
titel: Artikel auf Anfrage
stufe: 2
link: /artikel
stichworte: artikel auf anfrage, herstellerartikel, nicht lieferbar, artikel anfragen, preis auf anfrage, varianten preise, verfügbarkeit artikel, gehäuse anfrage, artikel bestellen, nicht bestellbar, shop artikel, festartikel
---

## Was „auf Anfrage“ bedeutet
<!-- quelle: src/lib/festartikel.ts -->
Ein Artikel „auf Anfrage“ ist ein Herstellerartikel ohne Preis. Er ist nicht bestellbar, sondern führt in die Anfrage.

## Die Schaltfläche „Artikel anfragen“
<!-- quelle: src/app/(site)/artikel/[slug]/page.tsx -->
Die Schaltfläche „Artikel anfragen“ führt in die Leistungsanfrage. Der Name des Artikels wird dabei mit übergeben.

## Preise in der Variantenübersicht
<!-- quelle: src/app/(site)/artikel/[slug]/page.tsx -->
Die Varianten eines Artikels stehen in einer Tabelle mit Merkmalen, Artikelnummer, Preis je Stück und Verfügbarkeit. Ist für eine Ausführung kein Preis gepflegt, steht dort „auf Anfrage“.

## Passt das Teil zu Ihrem Schlüssel?
<!-- quelle: src/app/(site)/artikel/[slug]/page.tsx -->
Bei Gehäusen und Ersatzteilen klären wir die Passung vor dem Kauf über die Anfrage. Dort können Sie Fahrzeug und Fotos angeben. Den Weg dorthin zeigt die Seite als Link „Zur Gehäuse-Anfrage mit Fahrzeug und Fotos“.

## Ein Beispiel aus dem Bestand
<!-- quelle: content/festartikel.json -->
Bei einzelnen Herstellerartikeln nennen wir Ausführung, Maße, Preis und Lieferzeit erst auf Anfrage. Beim BKS detect3000 ist das so beschrieben. Das Schließsystem ist für Schließanlagen mit abgestuften Berechtigungen gedacht.

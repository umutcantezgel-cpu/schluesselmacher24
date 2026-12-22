---
titel: Bestellen, Warenkorb und Versandart
stufe: 2
link: /warenkorb
stichworte: warenkorb, kasse, bestellen, versandart, abholung, abholung im fachbetrieb, versand, stückzahl ändern, zur kasse, bestellung online, keine passende versandart, zahlung und versand
---

## Der Warenkorb
<!-- quelle: src/app/(site)/warenkorb/page.tsx -->
Im Warenkorb sehen Sie Ihre Positionen im Überblick. Sie können dort die Stückzahl ändern, die Versandart wählen und anschließend zur Kasse gehen.

## Versandart wählen
<!-- quelle: src/app/(site)/warenkorb/warenkorb-ansicht.tsx -->
Ohne gewählte Versandart lässt sich kein Gesamtbetrag nennen. Die Versandarten im Warenkorb passen zu allen Produktklassen Ihrer Positionen. Ohne Auswahl fordert der Warenkorb Sie auf, zuerst eine Versandart zu wählen.

<!-- quelle: src/lib/versand/versandpartner.ts -->
Ihre Bestellung versenden wir mit DHL, außer Sie holen sie im Fachbetrieb ab.

## Abholung im Fachbetrieb
<!-- quelle: src/app/(site)/warenkorb/warenkorb-ansicht.tsx -->
Wählen Sie die Versandart Abholung, steht der Abholort direkt unter der Auswahl. Ist kein Standort gepflegt, entfällt diese Zeile.

## Keine gemeinsame Versandart
<!-- quelle: src/app/(site)/warenkorb/warenkorb-ansicht.tsx -->
Passen Ihre Artikel zu keiner gemeinsamen Versandart, zeigt der Warenkorb den Hinweis „Keine passende Versandart“. Die betroffenen Artikel bestellen Sie dann getrennt.

## Zahlung und Versand
<!-- quelle: src/app/(site)/kasse/page.tsx -->
Die Einzelheiten zu Zahlung und Versand stehen auf der Seite „Zahlung und Versand“. Dort finden Sie die Angaben, die für Ihre Bestellung gelten. Beträge stehen nicht in diesem Abschnitt.

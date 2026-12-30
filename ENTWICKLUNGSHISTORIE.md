# Entwicklungshistorie – Wolfsrudel

Diese Datei fasst die letzte gemeinsame Entwicklungsrunde chronologisch zusammen. Sie ist eine Zusammenfassung, kein vollständiger Gesprächs-Export. Zugangsdaten und Passwörter werden aus Sicherheitsgründen nicht dokumentiert.

## Auswertung und Darstellung

- Die Auswertungsseite wurde optisch überarbeitet und die Namen in Diagrammen besser lesbar gemacht.
- Diagrammbeschriftungen wurden um Beträge und Spielernamen ergänzt, zum Beispiel „153 € – Max“.
- Für einzelne Spieler kam eine persönliche Auswertung mit Jahresbeträgen und Verlauf über die Knobelabende hinzu. Die Darstellung wurde an ein bereitgestelltes Beispiel angepasst.
- Die Diagramme und Tabellen wurden für schmale Displays verbessert; breite Inhalte können mobil seitlich gescrollt werden.
- In der Jahresauswertung steht das aktuelle Jahr immer links, auch wenn es dafür noch keine Einträge gibt.

## Anmeldung und Verwaltung

- Eine Kennwortabfrage vor der Nutzung wurde ergänzt. Sie ist clientseitig und daher kein echter Zugriffsschutz: Der Anwendungscode bleibt öffentlich einsehbar. Für belastbare Authentifizierung wäre eine serverseitige Lösung nötig.
- Verwaltungsfunktionen wie „Abend eintragen“ sind angemeldeten Spielleitern vorbehalten.
- Regeln lassen sich einzeln hinzufügen, bearbeiten und löschen. Für die Eingabe und Bearbeitung gibt es ein großes Text-Popup; Regeln werden fortlaufend nummeriert.
- Die 23 bereitgestellten Regeln wurden für die Übernahme in die Anwendung vorbereitet. Lesende Nutzer sehen die Regeln ohne Verwaltungsbuttons; der vollständige Regeltext ist inzwischen direkt sichtbar.
- PayPal-Pool-Link und Abwesenheitsfaktor wurden auf eine separate Verwaltungsseite verschoben.

## Abende und Zahlungen

- In der Abendübersicht können Spielleiter pro Person den Zahlungsstatus zwischen „Offen“ und „Bezahlt“ umschalten. Der Status wird direkt in Supabase gespeichert; pro Abend wird außerdem die offene Summe angezeigt.
- Für das Zahlungs-Tracking musste zunächst die Supabase-Tabelle `evening_payments` angelegt werden. Nach der gemeldeten Schema-Fehlermeldung wurde die Einrichtung erläutert; anschließend bestätigte der Nutzer, dass es funktioniert.
- Der PayPal-Pool-Link ist durch Spielleiter änderbar und wird bei offenen Beträgen angezeigt.
- Der gemeinsame PayPal-Pool-Link kann Betrag und Notiz nicht zuverlässig vorausfüllen. Dafür wäre ein anderer PayPal-Ablauf mit Server-Backend erforderlich.
- Rückmeldungen beim Speichern des PayPal-Links erscheinen direkt im betreffenden Bereich. Bei Fehlern beim Zahlungsstatus wird der Status zurückgesetzt und eine Fehlermeldung angezeigt.

## Mobile Bedienung

- Die Eingabe eines Abends wurde für Smartphones in übersichtliche Spielerblöcke aufgeteilt. Anwesenheit, Strafe und Zusatz sind beschriftet; Ort und Zusatzgrund erhalten bei Bedarf eine eigene Zeile.
- Diagramme und Regeltexte wurden für schmale Bildschirme angepasst.
- Die Navigation wurde zunächst für mobile Geräte umgestaltet und danach auf Wunsch wieder auf eine einzelne horizontale Leiste zurückgeführt. Auf sehr schmalen Displays kann sie seitlich gescrollt werden.
- Für angemeldete Spielleiter gibt es oben neben dem Abmelden Plus- und Zahnrad-Schaltflächen für „Abend eintragen“ und „Verwaltung“.
- Zuletzt wurde die Breite des grauen Navigationshintergrunds korrigiert, damit er beim Verbreitern des Layouts nicht übermäßig mitwächst.

## Startseite und Logo

- Zunächst wurde ein eigenständiger Startseitenentwurf erstellt und anschließend in die Anwendung übernommen.
- Die Startseite zeigt dynamische Kennzahlen und Verknüpfungen zu den zentralen Bereichen. Eine separate Demo-Vorschau mit Beispielzahlen wurde entfernt.
- Das vorhandene Wolfsrudel-Logo wurde ohne weißen Hintergrund in Header und Startseite integriert.
- Das angezeigte Jahr richtet sich nach dem Kalenderjahr des Geräts und wechselt zum Jahreswechsel automatisch. Ein vorzeitig eingetragener Abend aus dem Folgejahr ändert das aktuelle Jahr nicht.

## Datenbereinigung

- Für den nicht mehr benötigten Gastspieler Corinna wurde eine gezielte Datenbank-Löschung vorbereitet. In der Unterhaltung wurde ausdrücklich festgehalten, dass die Löschung erst nach Ausführung des SQL im Supabase-Dashboard erfolgt. Ob sie tatsächlich ausgeführt wurde, ist aus dem Gespräch nicht ersichtlich.

## Projekt- und Prüfhinweise

- Die zentralen UI-Änderungen erfolgten in `index.html`; Bedienhinweise wurden bei Bedarf in `README.md` ergänzt.
- In der Entwicklungsrunde wurden wiederholt JavaScript-Syntax, Diff-Format und die lokale Vorschau geprüft. Ein Test auf einem echten Smartphone wurde nicht durchgeführt.

## Entwicklung am 29.12.2026

- Das Zahnrad-Symbol in der Kopfzeile wurde durch ein gleichmäßiges SVG ersetzt.
- Die Startseiten-Buttons wurden für schmale Displays auf die verfügbare Breite begrenzt.
- Die Nummerierung der Regeln wurde wiederhergestellt; die CSS-Grid-Darstellung hatte die Listenmarker ausgeblendet.
- Datumsfeld und Regel-Popup wurden für Smartphones angepasst. Für das weiterhin überstehende Datumsfeld in Safari und Edge folgten zusätzliche Begrenzungen der nativen WebKit-Darstellung sowie ein eigenes Kalender-Icon. Die letzte CSS-Version wurde veröffentlicht; ein erneuter Test auf dem betroffenen Smartphone steht noch aus.
- Ein animiertes, deutsches Spielleiter-Anleitungsvideo (16:9, etwa 1:46 Minuten) mit illustrativen App-Ansichten wurde erstellt. Sprechertext und SRT-Untertitel liegen separat bei; das MP4 hat keine eingesprochene Tonspur.
- Ein Fragezeichen-Button zum Öffnen des Videos in der App wurde erwogen, aber auf Wunsch nicht umgesetzt.

## Entwicklung am 30.12.2026

- Freiwillige Web-Push-Anmeldungen pro Gerät wurden auf der Startseite ergänzt. Nach erfolgreichem Speichern eines Abends erhalten angemeldete Geräte eine Nachricht mit Datum und Ort; Nutzer können Push dort auch wieder ausschalten.
- Für iPhone/iPad muss die App zum Home-Bildschirm hinzugefügt werden. Manifest, Service Worker und quadratische App-Icons wurden ergänzt; Android benötigt keine Installation auf dem Home-Bildschirm.
- Supabase erhielt eine geschützte Tabelle für Push-Abonnements sowie zwei Edge Functions. VAPID-Schlüssel liegen als Supabase Secrets und wurden nicht im Repository gespeichert. Es wurden keine Testnachrichten oder Testabende erzeugt.
- Die Änderungen wurden mit Commit `27db313` auf `main` veröffentlicht; der GitHub-Pages-Build war erfolgreich. Zum Zeitpunkt der Prüfung waren noch keine Geräte für Push angemeldet.
- Wichtige Nutzeranweisung: Das pauschale Markieren aller Strafen als bezahlt war einmalig. Neue oder zukünftige Strafen nicht automatisch als bezahlt markieren; neue Abende sollen ihren normalen offenen Zahlungsstatus behalten.
- Die aktuelle Live-Abfrage zeigte 174 € offene Strafen für 10 Spieler-Abende. Bei der Push-Umsetzung wurden keine Zahlungsdaten verändert.

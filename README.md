# Wolfsrudel

Die Startseite zeigt den Jahresbetrag, den offenen Zahlungsstand für angemeldete Spielleiter, den letzten Knobelabend und einen kurzen Jahresverlauf. Die Auswertung bleibt als eigener Navigationspunkt verfügbar; das aktuelle Jahr erscheint in den Diagrammen zuerst.

Das Wolfsrudel-Logo wird ohne weißen Hintergrund aus `wolfsrudel-logo.png` geladen; die Originaldatei bleibt unverändert.

## Zahlungsstatus

Für den Zahlungsstatus pro Person und Knobelabend einmalig `evening-payments.sql` im Supabase SQL Editor ausführen. Danach können angemeldete Spielleiter den Status im Bereich **Abende** als bezahlt oder offen markieren.

Der gemeinsame PayPal-Pool-Link lässt sich als angemeldeter Spielleiter unter **Verwaltung → PayPal-Pool** ändern. Er wird neben offenen Beträgen angezeigt; PayPal übernimmt Betrag und Spielernamen nicht automatisch.

Beim ersten Laden durch einen angemeldeten Spielleiter werden die 23 Startregeln einmalig gespeichert und ein vorhandener Regeltext ersetzt. Regeln werden fortlaufend nummeriert und stets vollständig angezeigt; Spielleiter können Regeln in einem großen Textfeld ergänzen oder bearbeiten und löschen. PayPal-Link und Abwesenheitsfaktor liegen im nur angemeldet sichtbaren Bereich **Verwaltung**.
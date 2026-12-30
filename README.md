# Wolfsrudel

Die Startseite zeigt den Jahresbetrag, den offenen Zahlungsstand für angemeldete Spielleiter, den letzten Knobelabend und einen kurzen Jahresverlauf. Die Auswertung bleibt als eigener Navigationspunkt verfügbar; das aktuelle Jahr erscheint in den Diagrammen zuerst.

Das Wolfsrudel-Logo wird ohne weißen Hintergrund aus `wolfsrudel-logo.png` geladen; die Originaldatei bleibt unverändert.

## Zahlungsstatus

Für den Zahlungsstatus pro Person und Knobelabend einmalig `evening-payments.sql` im Supabase SQL Editor ausführen. Danach können angemeldete Spielleiter den Status im Bereich **Abende** als bezahlt oder offen markieren.

Damit Besucher den Status ebenfalls sehen und bei bereits bezahlten Strafen kein PayPal-Link mehr erscheint, muss `evening-payments-public-status.sql` einmalig auf Supabase ausgeführt werden. Dadurch können alle Besucher sehen, welche Spieler ihre Strafen bezahlt haben.

### SQL aus VS Code ausführen

Die projektbezogene Supabase CLI ist als Entwicklungsabhängigkeit eingerichtet. In VS Code über **Terminal → Aufgabe ausführen** zuerst **Supabase: Anmelden**, danach **Supabase: Wolfsrudel verknüpfen** starten. Die Verknüpfung fragt im Terminal nach dem Datenbankpasswort; nicht im Chat oder in einer Datei speichern. Anschließend führt **Supabase: Zahlungsstatus öffentlich freigeben** die SQL-Datei im verknüpften Remote-Projekt aus. Das ist eine Änderung an der Live-Datenbank.

Der gemeinsame PayPal-Pool-Link lässt sich als angemeldeter Spielleiter unter **Verwaltung → PayPal-Pool** ändern. Er wird neben offenen Beträgen angezeigt; PayPal übernimmt Betrag und Spielernamen nicht automatisch.

Beim ersten Laden durch einen angemeldeten Spielleiter werden die 23 Startregeln einmalig gespeichert und ein vorhandener Regeltext ersetzt. Regeln werden fortlaufend nummeriert und stets vollständig angezeigt; Spielleiter können Regeln in einem großen Textfeld ergänzen oder bearbeiten und löschen. PayPal-Link und Abwesenheitsfaktor liegen im nur angemeldet sichtbaren Bereich **Verwaltung**.

## Push-Nachrichten für neue Abende

Besucher können auf der Startseite pro Gerät freiwillig Push-Nachrichten aktivieren. Nach dem erfolgreichen Speichern eines Abends erhalten angemeldete Geräte eine Nachricht mit Datum und Ort. Auf dem iPhone muss die Website zuerst zum Home-Bildschirm hinzugefügt werden; auf Android ist das nicht erforderlich.

Zum Einrichten im verknüpften Supabase-Projekt nacheinander die VS-Code-Aufgaben **Supabase: Push-Datenbank vorbereiten**, **Supabase: Push-Schlüssel einmalig einrichten** und **Supabase: Push-Funktionen bereitstellen** ausführen. Der Schlüssel-Schritt erzeugt VAPID-Schlüssel, überträgt sie direkt als Supabase Secrets und entfernt die temporäre lokale Datei. Diese Aufgabe nur einmal ausführen; ein neuer Schlüsselsatz erfordert, dass alle Geräte ihre Push-Anmeldung erneuern.

Die Datenbanktabelle ist nur für den serverseitigen Dienst zugänglich. Push-Abonnements lassen sich auf der Startseite für das jeweilige Gerät wieder ausschalten.
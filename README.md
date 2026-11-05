# Rheinpegel Bonn

Kleine Android-App (PWA) für den Wasserstand des Rheins am Pegel Bonn.

## Auf GitHub Pages veröffentlichen

1. Auf github.com ein neues öffentliches Repository anlegen, z. B. `rheinpegel`.
2. Alle Dateien aus diesem Ordner hochladen (Add file > Upload files).
3. Unter Settings > Pages bei Source "Deploy from a branch" wählen, dann `main` und `/ (root)`, speichern.
4. Nach etwa einer Minute ist die App erreichbar unter `https://DEINNAME.github.io/rheinpegel/`.

## Auf dem Handy installieren

Die Adresse in Chrome öffnen und auf "Als App installieren" tippen. Falls der Knopf fehlt: Chrome-Menü (drei Punkte) > "Zum Startbildschirm hinzufügen" > Installieren.

## Daten

- Aktuell: PEGELONLINE-Schnittstelle, bei jedem Öffnen neu geladen (Station `593647aa-9fea-43ec-a7d6-6476a76ae868`).
- `verlauf.csv`: Tageswerte (niedrigster und höchster Wert mit Uhrzeit) seit 1.1.2000 bis 5.11.2026, aus dem PEGELONLINE-Rohdaten-Download berechnet. Ungeprüfte Rohdaten, Lizenz DL-DE Zero 2.0.
- Die Schnittstelle liefert immer die letzten 31 Tage. Die App speichert diese Tage auf dem Handy und ergänzt damit den Verlauf. Wird sie länger als 31 Tage nicht geöffnet, entsteht im Verlauf eine Lücke. Die lässt sich schließen, indem `verlauf.csv` durch einen neuen Download ersetzt wird.

## Neue Version einspielen

Geänderte Dateien im Repository ersetzen. Die App holt sie beim nächsten Öffnen mit Internet von selbst.

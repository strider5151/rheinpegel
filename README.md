# Rheinpegel Bonn

Kleine Android-App (PWA) für den Wasserstand des Rheins am Pegel Bonn.

Live: https://strider5151.github.io/rheinpegel/ (GitHub Pages aus `main`, Ordner `/`)

## Auf dem Handy installieren

Die Adresse in Chrome öffnen, dann Optionen > "Als App speichern". Falls das nicht geht: Chrome-Menü (drei Punkte) > "Zum Startbildschirm hinzufügen".

## Dateien

- `index.html`: die ganze App (HTML, CSS, JavaScript). Einstellungen stehen oben im Skript unter `CONFIG`.
- `sw.js`: Offline-Betrieb und Aktualisierung.
- `verlauf.csv`: Tageswerte seit 2000.
- `manifest.webmanifest`, `icon-*.png`: Name und Symbol der installierten App.

## Daten

- Aktuell: PEGELONLINE-Schnittstelle, bei jedem Öffnen neu geladen (Station `593647aa-9fea-43ec-a7d6-6476a76ae868`).
- `verlauf.csv`: Tageswerte (niedrigster und höchster Wert mit Uhrzeit) seit 1.1.2000 bis 5.11.2026, aus dem PEGELONLINE-Rohdaten-Download berechnet. Ungeprüfte Rohdaten, Lizenz DL-DE Zero 2.0.
- Die Schnittstelle liefert immer die letzten 31 Tage. Die App speichert diese Tage auf dem Gerät und ergänzt damit den Verlauf. Für Tage in `verlauf.csv` gilt die Datei. Wird sie länger als 31 Tage nicht geöffnet, entsteht im Verlauf eine Lücke. Die lässt sich schließen, indem `verlauf.csv` durch einen neuen Download ersetzt wird.

## Neue Version einspielen

Bei jeder Änderung die Versionsnummer in `index.html` (`CONFIG.version` und Kommentar im Kopf) und in `sw.js` (`CACHE`) gemeinsam erhöhen, dann nach `main` übernehmen. Die App holt die neue Version beim nächsten Öffnen mit Internet von selbst.

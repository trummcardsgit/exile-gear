# EXILE GEAR 0.2 - kostenlos

Statische, deutschsprachige PWA fuer Path of Exile 2 auf PS5. Kein Backend, kein API-Key, keine kostenpflichtige Schnittstelle. Unabhaengiges Fan-Projekt.

## Start / Installation
1. Die Dateien in ein neues GitHub-Repository hochladen (index.html im Hauptverzeichnis).
2. Settings > Pages > Deploy from a branch > main / (root) waehlen. GitHub Pages ist fuer oeffentliche Repositories mit GitHub Free verfuegbar. Keine privaten Ausruestungsdaten ins Repository hochladen.
3. Die veroeffentlichte HTTPS-Adresse auf dem iPhone in Safari oeffnen, Teilen > Zum Home-Bildschirm. Auf Android im Browser installieren.

## Benutzung
- Mein Build: Klasse, Level, Hauptfaehigkeit, Faehigkeitsart und Schadensfokus speichern.
- Ausruestung: Platz antippen, Tooltip fotografieren, erkannten Text kontrollieren, speichern.
- Scannen: Platz waehlen, neuen Tooltip fotografieren, Text kontrollieren und vergleichen. Nur tatsaechlich ausgeruestete Gegenstaende als aktuelle Ausruestung speichern.
- Die Kamera arbeitet ueber den Datei-/Kamera-Dialog des Browsers. OCR wird beim Foto automatisch gestartet. Bei Problemen kann der Text manuell eingegeben werden.
- Einstellungen: JSON-Sicherung exportieren/importieren. Browserdaten koennen geloescht werden; regelmaessig sichern.

## Technische Grenzen
Tesseract.js 6.0.1 (Apache-2.0) wird vom CDN geladen; deutsch/englische Sprachdaten und WebAssembly werden zur Laufzeit heruntergeladen. Die Bilder selbst werden lokal verarbeitet. Internetzugang ist fuer das Laden erforderlich; vollstaendige Offline-OCR ist nicht garantiert. Die App hat keine automatische Cloud-KI. Der lokale Algorithmus bewertet erkannte Standardwerte anhand vereinfachter Gewichte, nicht die echte Charakter-DPS. Unbekannte oder bedingte Werte koennen eine sichere Empfehlung verhindern. Attributanforderungen, Fertigkeitskompatibilitaet, Widerstandsgrenzen, passive Fertigkeiten, spezielle Gegenstandseffekte und Marktwert muessen separat geprueft werden. Die Bewertung 50/100 bedeutet ungefaehr gleichwertig, kein absoluter Item-Qualitaetsscore. ChatGPT-Funktion ist optional und manuell.

## Tests
JavaScript-Syntax und sieben Beispielvergleiche mit Node.js geprueft. Browsernavigation in Entwicklungsumgebung administrativ gesperrt. Kein echter Smartphone-/Kamera-/OCR-End-to-End-Test durchgefuehrt.

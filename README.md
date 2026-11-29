# 🍌 Banana Cup – Turnierzentrale von Banana United

**Öffentliche Cup-Seite:** https://br-still-star-b99xns2r-bananacup.compute.c-7.eu-central-1.aws.neon.tech/

Das Design entspricht dem offiziellen Banana-Cup-Konzept: Stadion-Navy, Gelb, Royalblau, Wappen und ein dynamischer K.-o.-Turnierbaum. Die Plattform funktioniert für EA FC/Pro Clubs und andere kleine Turniere.

## Turnier erstellen
- **2 bis 64 Teams** auswählen – nicht auf 8 Teams beschränkt.
- **Liga**, **direktes K.-o.** oder **Liga mit anschliessender K.-o.-Phase**.
- Bei K.-o.-Turnieren den **Turnierbaum ein- oder ausblenden**.
- Teams durch den Admin **nur mit Name und optionalem Logo** anlegen, ohne Spielerlisten und E-Mail-Adressen.
- Für jedes Team ein **eigenes Resultatpasswort** erzeugen oder ändern.
- Teams können damit ausschliesslich **eigene noch offene Spielresultate** eingeben. Sonstige Änderungen sind Admin-only.
- Spielplan und Tabelle werden automatisch generiert; bei K.-o. werden Sieger automatisch weitergereicht.

## Zugang
Das gesamte Cup-Portal ist durch ein gemeinsames Passwort geschützt. Daneben haben Admin und Teams **getrennte Logins**. Die administrativen Zugangsdaten liegen ausschliesslich im Hostingkonto und gehören nicht ins Repository.

## Kurzanleitungen
- [Admin-Kurzanleitung](ADMIN-KURZANLEITUNG.md) – Turnier erstellen, Teams hinzufügen, Passwörter vergeben.
- [Work-Projektübergabe](WORK-HANDOFF.md) – Architektur, laufende Infrastruktur und Anforderungen für die Weiterentwicklung in ChatGPT Work.

## Aktuelle Architektur
- `neon-function.js`: Live-API und Zugangsschutz auf Neon Functions/Node 24
- `static/app.js`: Oberfläche und Admin-Creator
- `static/style.css`: Marken-Design + Erweiterungen
- `static/index.html`: Website
- `static/banana-cup-crest*.webp`: originales Wappenmotiv aus der Designvorlage
- `scripts/smoke.sh`: externer Test für Live-Seite, Passwortsperre, API und Berechtigungen
- `.github/workflows/syntax.yml`: automatische Syntax- und Live-Tests

Die Python-Version `app.py` und alte Render-Anleitungen sind **nicht** die aktuelle Live-Plattform.

## Kosten
Bestehende kostenlose Neon-Instanz ohne eigene Domain und ohne hinterlegte Zahlungsmethode. Gratislimits und Anbieterbedingungen können sich ändern.

## Hinweis zum Teststatus
Server, öffentliche Passwortsperre, Datenbank, veröffentlichte Oberfläche und die Sperre unbefugter Verwaltungsaktionen werden automatisch geprüft. Ein vollständiger produktiver Admin-/Team-End-to-End-Test mit realen Passwörtern sollte vor einem grösseren Turnier zusätzlich durchgeführt werden.

# 🍌 Banana Cup – öffentliche Turnierseite von Banana United

**Live-Website:** https://br-still-star-b99xns2r-bananacup.compute.c-7.eu-central-1.aws.neon.tech/

## Nächster Cup: 2 × 4 Teams und ein Finale

Die aktuelle Veranstaltung ist ab **6. Dezember 2026** für genau **acht Teams** eingerichtet:

- **Gruppe A:** die ersten vier vom Admin eingetragenen Teams.
- **Gruppe B:** die nächsten vier vom Admin eingetragenen Teams.
- Pro Gruppe drei Spieltage mit je zwei Spielen, insgesamt **sechs Partien pro Gruppe** (12 Gruppenspiele insgesamt).
- Tabellen werden nach den Ergebnissen automatisch neu berechnet. Es gilt Sieg 3 Punkte, Remis 1 Punkt; bei Gleichstand: Tordifferenz, Tore, danach Teamname.
- **Nur die Erstplatzierten** aus Gruppe A und B erreichen das **einzige Finale**; es gibt keine Halbfinals.
- Der Finalweg wird schon vor dem Turnier angezeigt; nach Abschluss aller Gruppenspiele füllt der Server beide Finalplätze automatisch.

## Öffentlich ohne Passwort

**Jede Person** kann die Website, beide Spielpläne, Tabellen und das Finale mit dem Link direkt öffnen – **ohne Login und ohne das alte Seitenpasswort**. Bearbeitung ist davon strikt getrennt:

- Admin öffnet über **ADMIN-LOGIN** eine einfache Passwortabfrage (kein Benutzername). Nach dem Login bleibt er auf der **gleichen Startseite wie alle Besucher**. Zusätzlich erscheint eine schmale Werkzeugleiste zum Hinzufügen/Bearbeiten von Teams und zum Erstellen des Spielplans.
- Ausschliesslich der Admin erstellt Teams, vergibt Logos und speichert/korrigiert Resultate.
- Im jeweiligen Spielplan die Tore **direkt in die beiden kleinen Felder** eingeben und mit **✓** speichern.
- Der Finalscore wird im oberen Finalfeld vom Admin über einen Bearbeiten-Button erfasst.
- Es gibt für den aktuellen Modus **keine Team-Registrierung oder Team-Resultatmeldung**.

Das aktuelle Cup-Projekt enthält noch allgemeine Modi (2–64 Teams, Liga, K.-o., Liga + K.-o.); der derzeit aktive Modus lautet `groups_final` und ist auf acht Teams begrenzt.

## Branding und Medienpartner

Das offizielle Banana-Cup-Wappen wird verwendet. **FK Gaming** ist als Sponsor mit dem hochgeladenen, zugeschnittenen Original-PNG direkt unter der Startseiten-Einleitung deutlich sichtbar. **PCM – Pro Clubs Magazine** steht daneben als offizieller Medienpartner mit PNG-Logo und Instagram-Verlinkung. Beide Partner sind auch im Footer aufgeführt.

## Projektstruktur

- `neon-function.js` – aktiver Node-Server: öffentliche GET-Routen, admin-geschützte Schreibaktionen und Gruppen/Final-Logik
- `static/app.js` – Oberfläche, Gruppen-Spielpläne, Inline-Resultate und Tabellen
- `static/style.css` – Banana Cup Design
- `static/banana-cup-crest.webp`, `static/banana-cup-crest-mini.webp`, `static/pcm-official-media-partner.png` – Originalmarken
- `scripts/smoke.sh` + `.github/workflows/syntax.yml` – automatische Prüfungen der öffentlichen Website
- `app.py` – historische Python-Alternative, **nicht** Live-Backend

[Kurzanleitung für die Turnierleitung](ADMIN-KURZANLEITUNG.md) · [Übergabe für ChatGPT Work](WORK-HANDOFF.md)

## Kosten

Weiterhin bestehendes Neon-Free-Projekt, keine eigene Domain und keine hinterlegte Zahlungsmethode für das Hosting. Anbieter-Limits können sich ändern.

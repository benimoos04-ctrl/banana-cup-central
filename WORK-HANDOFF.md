# Banana Cup – Übergabe an ChatGPT Work

**Stand:** 6. Dezember 2026

## Aktuell live (massgeblich)

- Repo: https://github.com/benimoos04-ctrl/banana-cup-central
- Website: https://br-still-star-b99xns2r-bananacup.compute.c-7.eu-central-1.aws.neon.tech/
- Neon-Projekt `gentle-pond-89083797`, DB `banana_cup`; Neon Functions Node 24
- **Aktueller Modus:** `groups_final`, genau **8 Teams**, zwei Vierergruppen mit je sechs Gruppenspielen, die beiden Gruppensieger spielen ein Finale. Keine Halbfinals.
- **Öffentlich:** Besucher dürfen `/`, `/api/state` und alle statischen Ressourcen ohne Passwort und Login aufrufen.
- **Verwaltung:** Nur der Admin meldet sich mit seinem privaten Passwort an und darf Teams sowie Resultate ändern. Keine Team-Resultatmeldungen im `groups_final`-Modus.
- **Ergebnisbedienung:** Torzahlen direkt in den Gruppenspielzeilen eintippen und mit ✓ speichern; Finale über eigene Score-Maske.
- **Gruppenzuordnung:** erste vier vom Admin hinzugefügte Teams = Gruppe A, nächste vier = Gruppe B; Speicherung nach `participants.joined_at,club_id`.
- **Automatik:** je 3 Spieltage pro Gruppe, Tabellen mit 3/1/0 Punkten, Tordifferenz, Toren, danach alphabetischer Teamname als letzter Tiebreaker; Finalisten nach Abschluss jeder Gruppe automatisch gesetzt.
- **Design:** Banana-Cup-Wappen, luftiges Stadion-Design, **FK Gaming** als deutlich sichtbarer Sponsor (PNG), **PCM** als offizieller Medienpartner (PNG); zwei Spielplan-Spalten und Finalpfad darüber. Besucher und Admin sehen dieselbe Startseite; Admin erhält zusätzlich eine schmale Toolbar und Inline-Resultatfelder. Kein Login-Redirect auf die separate Verwaltung. 
- **Kosten:** bestehender Neon-Free-Tarif, keine Domain oder Zahlungsmethode.

## Code und Tests

`neon-function.js`, `static/app.js`, `static/style.css`, `static/index.html` und `static/*.webp/png` sind die aktiven Quellen. Der Deploy auf Neon Functions erfolgt als ZIP mit `index.js` (serverseitig `FILES_INJECT` durch HTML/CSS/JS/Bilddateien ersetzen) plus `package.json`. Keine Passwörter oder Datenbank-URLs im GitHub-Repository.

`.github/workflows/syntax.yml` führt Syntax- und öffentliche HTTP-Smoke-Tests aus. Der Smoke-Test prüft offene Website ohne Gate, Gruppentabellen, Markenbilder und gesperrte Schreibaktionen.

Weitere alte Modi 2–64 Teams, Liga/K.-o./Liga+K.-o. sind noch im Generator vorhanden, dürfen aber den aktiven `groups_final`-Cup nicht beschädigen. Für künftige Weiterentwicklung: optional dynamische Teamzuweisung, expliziter Tiebreaker bei vollständigem Tabellen-Gleichstand, Admin-End-to-End-Tests und Ergebnisexport.

**Vorgeschlagener Work-Auftrag:** »Bitte arbeite am bestehenden Repo benimoos04-ctrl/banana-cup-central weiter. Lies WORK-HANDOFF.md. Erhalte den aktuell öffentlichen Cup mit zwei Vierergruppen und einem Finale, Admin-only-Resultatbearbeitung und kostenloses Neon-Hosting. Teste vor jedem Deployment.«

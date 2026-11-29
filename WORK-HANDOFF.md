# Banana Cup – Weiterarbeit mit ChatGPT Work

Stand: 30. November 2026

## Bestehendes Projekt
- GitHub-Repository: https://github.com/benimoos04-ctrl/banana-cup-central
- Live-Website (kein eigener Domainkauf nötig): https://br-still-star-b99xns2r-bananacup.compute.c-7.eu-central-1.aws.neon.tech/
- Hosting: Neon Functions, Node.js 24
- Datenbank: Neon PostgreSQL, Projekt `gentle-pond-89083797`, DB `banana_cup`
- Der Code für die tatsächlich veröffentlichte Website liegt in `neon-function.js`, `static/app.js`, `static/style.css` und `static/index.html`. `app.py` ist eine historische Alternativversion und darf nicht als aktueller Produktivserver behandelt werden.

## Produktanforderungen
Die Banana-Cup-Seite dient dem Veranstalter von EA-FC-/Pro-Clubs-Cups. Das originale visuelle Konzept (Gelb #FFD400, Navy, Royalblau, Stadion, Bananenwappen) muss erhalten bleiben.

1. **Admin-only Organisation:** Nur die Turnierleitung legt Teams an, ändert Namen/Logos, vergibt Zugangspasswörter, ändert Turnierformat, erstellt Spielpläne, setzt Termine und korrigiert Resultate.
2. **Einfaches Teamprofil:** Nur Name + optionaler Logo-Upload; keine Spielerlisten, keine öffentliche Vereinsregistrierung, keine E-Mail-Adresse.
3. **Individuelles Resultatpasswort:** Für jedes Team wird ein Passwort automatisch erzeugt, einmalig angezeigt oder vom Admin geändert. Team kann damit nur eigene noch offene Spielresultate einreichen. Danach nur Admin-Korrektur.
4. **Turniergrösse:** Jede Zahl von 2 bis 64 Teams. KO unterstützt Freilose bei nicht-potenz-von-zwei Teamzahlen; vor Generierung müssen genau so viele Teams erfasst sein wie konfiguriert.
5. **Turnierform:** Liga (Jeder gegen jeden), direktes K.-o., Liga + nachfolgende K.-o.-Phase (Top 2/4/8/16/32/64 soweit passend).
6. **Anzeige:** Turnierbaum bei KO-Modi separat ein- und ausblendbar; Tabelle bei Liga-Modi; Spielplan/Resultate immer sichtbar.
7. **Zugangsschutz:** Website hinter gemeinsamem Passwort `banana`; der separate Admin-Zugang ist privat konfiguriert. Passwörter niemals in GitHub oder öffentlichen Dokumenten schreiben.
8. **Kosten:** 0 CHF; keine zusätzliche Domain, keine Kreditkarte und keine kostenpflichtigen Ressourcen aktivieren.

## Bedienung
- Öffne die Website und gib das gemeinsame Website-Passwort ein.
- Wähle rechts oben **ADMIN** und melde dich mit dem separaten Adminpasswort an.
- In **VERWALTUNG** Cup-Name, Teamzahl, Modus und Baumansicht wählen und speichern.
- Teams mit **+ TEAM HINZUFÜGEN** anlegen. Resultatpasswort einmalig kopieren und dem jeweiligen Team geben.
- Nach Eingabe aller Teams **SPIELPLAN GENERIEREN**.
- Bei **Liga + K.-o.** nach Abschluss aller Ligaspiele die K.-o.-Phase separat starten.
- Teams wählen **RESULTAT MELDEN**, melden sich mit Teamname + Resultatpasswort an und können ausschliesslich eigene noch offene Matches melden.

## Technische Hinweise
- Die Backend-API nutzt den Neon HTTPS SQL-Treiber ohne zusätzliche npm-Abhängigkeiten.
- Das Neon-Function-Bundle enthält HTML/CSS/JS und die WebP-Wappen als eingebettete Ressourcen.
- Servercode verwaltet Schema-/Spaltenmigrationen und Passwort-Hashing (PBKDF2).
- Ergebniskorrekturen bei K.-o.-Spielen können nachfolgende Resultate zurücksetzen.
- `.github/workflows/syntax.yml` führt Syntax- und externe Smoke-Tests aus; `scripts/smoke.sh` testet Website-Passwort, API, Datenbank und Berechtigungsgrenzen.
- Das Design-Upgrade steht am Ende von `static/app.js` und wurde in `static/style.css` ergänzt.
- Wichtig für künftige Verbesserungen: Auth-Ratenlimits, mehrstufige Ergebniskonflikt-Freigaben, Export (CSV/PDF), Cup-Historie und Tests für Admin-Workflows können als nächste Schritte folgen, wenn gewünscht.

## Übergabe in ChatGPT Work
ChatGPT Work im Produkt öffnen und diesen GitHub-Link angeben. Wunschformulierung:
> Arbeite am bestehenden Banana Cup im Repository benimoos04-ctrl/banana-cup-central weiter. Berücksichtige WORK-HANDOFF.md. Erhalte das Design, den kostenlosen Neon-Betrieb und die Admin-only-Verwaltung. Teste Änderungen, bevor du sie veröffentlichst.

Das ChatGPT-Produkt muss in den Work-Modus gewechselt werden; ein normaler Chat kann sich nicht eigenständig in den Work-Modus umschalten.

# claude-code-team-setup — Kurzfassung

Dieses Beispiel-Repository zeigt, wie man **Claude Code für ein Entwicklungsteam**
einrichtet. Die gesamte Konfiguration liegt versioniert im Repository und gilt damit für
alle Entwicklerinnen und Entwickler gleich. Den Ablauf haben die Menschen in der Hand.

Die ausführliche englische Fassung steht in [README.md](README.md).

## Was drin ist

- **`CLAUDE.md`:** Architekturregeln, Konventionen, Definition of Done (`npm run check`
  grün) und Hinweise zum Kontext-Management
- **`.claude/settings.json`:** Berechtigungen in drei Stufen
  - **erlaubt:** Tests, Lint, lokales Git
  - **mit Nachfrage:** `git push`, Pakete installieren, PRs anlegen
  - **verboten:** `.env` und Secrets lesen, Force-Push, `sudo`, Deployments
- **Hooks:**
  - Vor Tool-Aufrufen blockieren sie gefährliche Befehle und Secrets.
  - Nach Änderungen formatieren sie die Datei und starten die Tests.
  - Fehler gehen direkt an Claude zurück.
  - Die Hooks sind selbst getestet, und zwar in beide Richtungen: was blockiert werden muss
    und was weiter funktionieren muss.
- **Subagents:** `planner`, `reviewer`, `test-writer`, `security-reviewer`, `tutor`
  (erklärt neuen Teammitgliedern Code und Setup, ändert nichts)
- **Skills:** `/spec-to-tasks`, `/pr-review`, `/write-adr`, `/release-notes`
- **`.mcp.json`:** GitHub und Atlassian (Jira/Confluence) ohne Zugangsdaten. GitHub liest
  ein Token aus der Umgebungsvariable `GITHUB_PAT`, Atlassian meldet sich per OAuth im
  Browser an.
- **CI:**
  - Lint, Format, Typecheck und Tests laufen bei jedem Pull Request.
  - Dazu kommt ein KI-Review, das nur kommentiert und nur Leserechte hat.
  - Die Freigabe gibt ein Mensch über Branch-Protection und CODEOWNERS.
- **`docs/`:**
  - Ablauf von der Spezifikation bis zum Deployment mit vier menschlichen Freigabepunkten
  - Leitplanken und Sandboxing
  - Onboarding in 30 Minuten
  - Pairing-Leitfaden
  - Einführungsplan für zwei Pilot-Teams über fünf Monate mit Messgrößen und Übergabe

## Schnellstart

Voraussetzungen sind Node.js ab Version 24 und Claude Code.

```bash
npm ci
cp .env.example .env
npm run check
claude
```

## Wie ich es bei einem Team einführen würde

1. Ich übertrage das Muster auf das echte Repository des Teams, statt diese Vorlage zu
   kopieren.
2. Vor dem Start prüfe ich die Konfiguration gemeinsam mit dem Security-Team.
   Organisationsweite Regeln kommen in die Managed Settings.
3. Nach 30 Minuten Onboarding folgen drei Pairing-Termine an echten Tickets. Am Rechner
   sitzt die Entwicklerin oder der Entwickler.
4. Ich messe gegen eine Ausgangsbasis:
   - **Geschwindigkeit:** Durchlaufzeit
   - **Qualität:** Fehlerquote, Nacharbeit
   - **Auswertung:** pro Team, nie pro Person
5. Das Team übernimmt die Konfiguration. Ab Monat 4 pflegen zwei Champions pro Team
   `CLAUDE.md`, Skills und Leitplanken.
6. Plan, Merge und Release gibt immer ein Mensch frei.

Alle Firmen-, Team- und Ticketnamen sind Platzhalter.

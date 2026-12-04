# How this repository was built

This repository was built with Claude Code on 2026-11-27, steered by me. The prompt below
set the rules: check the current official docs first, placeholders only, plan before
building, no commit or push without my approval. I reviewed every rule and later tested the
guardrails against themselves (see branch/PR `fix/guardrail-gaps`).

Commits made with Claude carry a `Co-Authored-By` trailer, so the Git history shows which
changes were AI-assisted.

## The original prompt (German, verbatim)

<!-- prettier-ignore-start -->
> Aufgabe: Baue ein öffentliches Beispiel-Repository "claude-code-team-setup", das zeigt,
> wie ich Claude Code für ein Entwicklungsteam einrichten würde. Es dient als Demo für
> Kundengespräche. Sprache: README und Doku auf Englisch, zusätzlich eine kurze deutsche
> Zusammenfassung (README.de.md).
>
> WICHTIG vorab:
> - Claude Code entwickelt sich schnell. Prüfe für jede Konfiguration zuerst die aktuelle
>   offizielle Dokumentation (Settings, Permissions, Hooks, Subagents, Skills, MCP, GitHub
>   Action) und nutze genau die aktuell gültigen Formate. Liste mir am Anfang kurz auf,
>   welche Doku-Seiten du verwendet hast.
> - Keine Secrets, keine Kundendaten, keine echten Firmennamen. Nur Platzhalter.
> - Erst Plan zeigen, dann bauen. Nicht committen oder pushen ohne meine Zustimmung.
>
> Inhalt:
> 1. Kleine Beispiel-Anwendung (z. B. ein REST-Service in TypeScript oder Python mit Tests),
>    damit die Workflows an echtem Code sichtbar sind.
> 2. Team-weite Konfiguration im Repo (versioniert, für alle Entwickler gleich):
>    - CLAUDE.md auf Projektebene: Architekturregeln, Konventionen, Definition of Done
>      (Lint + Tests grün), Hinweise zum Kontext-Management.
>    - Settings mit Permissions: erlaubt / mit Nachfrage / verboten
>      (z. B. .env und Secrets lesen verboten, git push und Deployments nur mit Freigabe).
>    - Hooks als Leitplanken: vor Tool-Aufrufen gefährliche Befehle und Secrets blockieren,
>      nach Änderungen automatisch formatieren und Tests starten.
>    - Subagents: planner (Spezifikation → Aufgaben), reviewer (Code-Review mit Checkliste),
>      test-writer, security-reviewer.
>    - Skills: z. B. "spec-to-tasks", "pr-review", "write-adr", "release-notes".
>    - MCP-Konfiguration für GitHub und Jira/Confluence mit Platzhaltern für Zugangsdaten,
>      plus Doku, wie man sie lokal aktiviert.
> 3. CI/CD: GitHub Actions mit Lint und Tests sowie ein KI-gestütztes Code-Review
>    (Claude-GitHub-Action), bei dem ein Mensch die Freigabe gibt.
> 4. docs/:
>    - ai-native-sdlc.md: der Ablauf Spezifikation → Plan → Umsetzung → Review → Test →
>      Deployment, mit den menschlichen Freigabepunkten.
>    - guardrails.md: welche Leitplanken warum, Sandboxing-Optionen.
>    - onboarding.md: wie ein neuer Entwickler in 30 Minuten startklar ist.
>    - pairing-guide.md: wie ich mit Entwicklern im Pairing arbeite, typische Hürden.
>    - rollout-plan.md: Einführung in zwei Pilot-Teams über 5 Monate, mit Messgrößen
>      (Durchlaufzeit, Qualität) und Übergabe an das Team.
> 5. README: Ziel, Struktur, Schnellstart, und ein Abschnitt "Wie ich es bei einem Team
>    einführen würde".
>
> Am Ende: ruff/eslint und Tests laufen lassen, alles grün. Zeig mir eine Übersicht der
> Dateien und den Diff, dann warte auf mein Okay.
<!-- prettier-ignore-end -->

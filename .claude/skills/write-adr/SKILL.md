---
name: write-adr
description: Write an Architecture Decision Record in docs/adr/ using the team template. Use when a design decision was made or needs to be made and should be documented.
argument-hint: '[decision title]'
---

Write an ADR for: $ARGUMENTS

1. List `docs/adr/` and take the next free number (four digits, e.g. `0002`).
2. File name: `docs/adr/<number>-<kebab-case-title>.md`.
3. Use the template in [template.md](template.md). Fill every section; write "n/a" rather
   than deleting a section.
4. Status is `Proposed`. Only a human changes it to `Accepted`.
5. Options: at least two real alternatives, including "do nothing" when it is one. State the
   trade-off of each honestly — an ADR that only lists advantages of the chosen option is
   not a decision record.
6. Keep it under one page. Link code, tickets or PRs instead of copying them.

Show the draft and ask before writing the file if any section relies on an assumption.

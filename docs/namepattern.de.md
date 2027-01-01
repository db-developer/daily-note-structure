<!-- rollup:hide -->

<!-- The settings show this text as a section of a page, without this heading. -->
<!-- markdownlint-configure-file { "MD041": false } -->

## Name Pattern

<!-- rollup:end -->

Das **Name Pattern** legt fest, wie der Name einer Datei oder eines Ordners erzeugt wird.
Es besteht aus beliebigen Zeichen und **Patterns**, die in **doppelte geschweifte Klammern**
eingeschlossen werden: `{{<pattern>}}`.

### Wichtig

- Patterns müssen gültige **moment.js**-Format-Tokens sein.
- **Keine Inline-Kombinationen**:
  - ❌ Ungültig: `{{YYYY-MM-DD}}`
  - ✅ Gültig: `{{YYYY}}-{{MM}}-{{DD}}`
- Die Namen von Monaten und Tagen und die Wochen von `{{w}}` und `{{ww}}` richten sich nach
  der Einstellung **Sprache und Formatierung**.

### Semantik von Dateinamen und Dateiendungen

- Der Name wird **ohne Endung** eingegeben.
- Jede Datei ist eine Notiz: Das Plugin ergänzt die Endung `.md`.
- Ein Ordner bekommt keine Endung.
- Nicht möglich sind die Zeichen `\ / : * ? " < > |` und ein Punkt am Anfang.

### Beispiele

- Datei `Tägliche Notiz - {{YYYY}}-{{MM}}-{{DD}}`  
  → Erzeugt täglich eine Notiz, z. B. `Tägliche Notiz - 2026-01-15.md`

- Datei `Projekt_{{YYYY}}-{{MM}}_Zusammenfassung`  
  → Erzeugt monatlich eine Notiz, z. B. `Projekt_2026-01_Zusammenfassung.md`

- Ordner `{{MM}} - {{MMMM}}`  
  → Erzeugt monatlich einen Ordner, z. B. `01 - Januar`

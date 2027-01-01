<!-- rollup:hide -->

<!-- The settings show this text as a section of a page, without this heading. -->
<!-- markdownlint-configure-file { "MD041": false } -->

## Template

<!-- rollup:end -->

Das **Template** ist der Pfad zu einer Markdown-Datei, deren Inhalt während der Erstellung verwendet wird.

Das Feld schlägt die Notizen deines Vorlagenordners vor: des Ordners von Templater, sonst des
Ordners des Obsidian-Plugins **Vorlagen**. Ohne einen solchen Ordner lässt sich keine Vorlage
auswählen.

Du kannst auch den Pfad jeder anderen Notiz eintippen. Der Text ist rot, bis es die Notiz gibt.
Die Zeile unter dem Feld zeigt gelb, welcher Teil des Pfads passt, und rot, was falsch ist.
Groß- und Kleinschreibung zählen.

### Verwendung

- **Für Dateien**  
  Der Inhalt der erzeugten Datei entspricht exakt dem Template.

- **Für Ordner**  
  Eine Markdown-Datei mit dem Ordnernamen wird innerhalb des neuen Ordners erstellt,  
  **nur wenn ein `template` angegeben ist**.  
  Diese Datei ist immer eine Markdown-Datei (`.md`), und sowohl der Dateiname  
  als auch die `.md`-Endung sind **implizit festgelegt und nicht konfigurierbar**.

### Hinweis

Bei der Arbeit mit Ordnern wird die Verwendung eines **Folder Note Plugins** für
beste Ergebnisse empfohlen.

### Beispiel

- `templates/daily`  
  → Wird als Inhalt für neue Dateien oder als Folder Note verwendet.

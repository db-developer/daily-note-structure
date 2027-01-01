<!-- rollup:hide -->

# Kompatibilität

[\[README\]](../README.md) • [\[ENGLISH\]](compatibility.md)

<!-- rollup:end -->

Wie Daily Note Structure mit anderen Plugins zusammenarbeitet, und was du dabei beachten solltest.

## Getestet

Getestet mit Obsidian 1.16.2:

| Plugin | Version | Zusammen mit diesem Plugin |
| --- | --- | --- |
| [Folder notes](https://community.obsidian.md/plugins/folder-notes) | 1.8.33 | Ein Klick auf einen Ordner öffnet seine Notiz, z. B. `2026/2026.md`. Die Option **Storage location** muss auf **Inside the folder** stehen. |
| [Templater](https://community.obsidian.md/plugins/templater-obsidian) | 2.27.0 | Führt die Befehle einer Vorlage in der neuen Notiz aus. Seine Option **Trigger Templater on new file creation** muss an sein, auch nach einem Update, siehe [Einstellungen von Templater](#einstellungen-von-templater). |

## Gut zu wissen

### Vorlagenordner

Dieses Plugin schlägt die Vorlagen eines Ordners vor. Ist Templater an und hat einen
Vorlagenordner, ist es dieser. Sonst ist es der Ordner des Obsidian-Plugins **Vorlagen**. Bei
Templater heißt die Einstellung **Template folder location**, bei Obsidian **Speicherort für
Vorlagen**.

### Einstellungen von Templater

Templater führt die Befehle in einer neuen Notiz nur mit diesen Einstellungen aus. Sonst
bleiben sie als Text in der Notiz stehen:

- **Trigger Templater on new file creation** ist an. Diese Option gilt nur für das Gerät, auf
  dem du sie einstellst. Schalte sie deshalb auf jedem deiner Geräte ein. Prüfe sie nach einem
  Update von einer älteren Version von Templater: Sie kann dann aus sein, obwohl sie vorher an
  war. Solange sie aus ist, steht das gelb in den Einstellungen dieses Plugins unter dem
  Vorlagenordner.
- **Only trigger for files matching a template rule** ist aus.
- **Template matching mode** steht auf **None**, falls eine deiner Vorlagen nur aus
  Eigenschaften besteht. In den anderen Modi behandelt Templater eine solche Notiz als leer.

### Symbol der täglichen Notiz ausblenden

Obsidian hat ein eigenes Symbol für die tägliche Notiz. Wenn du nur deine Struktur benutzt,
kannst du es ausblenden:

1. Öffne **Einstellungen → Oberfläche → Werkzeugleiste**.
2. Schalte **Heutige Notiz öffnen** aus.

## Besser nicht

- **Ordnernotizen von zwei Plugins anlegen lassen.** Ist die Option **Auto-create on
  folder creation** von Folder notes an, legt es zuerst eine leere Notiz an. Die Vorlage
  aus deiner Struktur wird dann nicht benutzt.
- **Dieselbe tägliche Notiz auf zwei Wegen anlegen.** Legt das Obsidian-Plugin **Tägliche
  Notizen** die Notiz zuerst an, bleibt sie, wie sie ist. Die Vorlage aus deiner Struktur
  wird dann nicht benutzt.

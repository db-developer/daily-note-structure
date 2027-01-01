<!-- rollup:hide -->

# Kompatibilität

[\[README\]](../README.md) • [\[ENGLISH\]](compatibility.md)

<!-- rollup:end -->

Wie Daily Note Structure mit anderen Plugins zusammenarbeitet, und was du dabei beachten solltest.

## Getestet

Getestet mit Obsidian 1.16.2:

| Plugin | Version | Zusammen mit diesem Plugin |
| --- | --- | --- |
| [Folder notes](https://community.obsidian.md/plugins/folder-notes) | 1.7.22 | Ein Klick auf einen Ordner öffnet seine Notiz, z. B. `2026/2026.md`. Die Option **Storage location** muss auf **Inside the folder** stehen. |
| [Templater](https://community.obsidian.md/plugins/templater-obsidian) | 2.3.3 | Führt die Befehle einer Vorlage in der neuen Notiz aus. Die Option **Trigger Templater on new file creation** muss an sein, sonst bleiben die Befehle als Text in der Notiz stehen. |

## Gut zu wissen

### Symbol der täglichen Notiz ausblenden

Obsidian hat ein eigenes Symbol für die tägliche Notiz. Wenn du nur deine Struktur benutzt,
kannst du es ausblenden:

1. Öffne **Einstellungen → Oberfläche → Werkzeugleiste**.
2. Schalte **Heutige Notiz öffnen** aus.

## Besser nicht

- **Ordnernotizen von zwei Plugins anlegen lassen.** Ist die Option **Automatically create
  folder notes** von Folder notes an, legt es zuerst eine leere Notiz an. Die Vorlage aus
  deiner Struktur wird dann nicht benutzt.
- **Dieselbe tägliche Notiz auf zwei Wegen anlegen.** Legt das Obsidian-Plugin **Tägliche
  Notizen** die Notiz zuerst an, bleibt sie, wie sie ist. Die Vorlage aus deiner Struktur
  wird dann nicht benutzt.

<!-- rollup:hide -->

# Compatibility

[\[README\]](../README.md)

<!-- rollup:end -->

How Daily Note Structure works together with other plugins, and what you should know about it.

## Tested

Tested with Obsidian 1.16.2:

| Plugin | Version | Together with this plugin |
| --- | --- | --- |
| [Folder notes](https://community.obsidian.md/plugins/folder-notes) | 1.7.22 | A click on a folder opens its note, e.g. `2026/2026.md`. The option **Storage location** has to be **Inside the folder**. |
| [Templater](https://community.obsidian.md/plugins/templater-obsidian) | 2.3.3 | Carries out the commands of a template in the new note. The option **Trigger Templater on new file creation** has to be on; otherwise, the commands stay in the note as text. |

## Good to know

### Hide the icon of the daily note

Obsidian has an icon of its own for the daily note. If you only use your structure, you can
hide it:

1. Open **Settings → Interface → Ribbon menu configuration**.
2. Switch off **Open today's daily note**.

## Better not

- **Have folder notes created by two plugins.** If the option **Automatically create folder
  notes** of Folder notes is on, it creates an empty note first. The template of your
  structure is not used then.
- **Create the same daily note in two ways.** If the core plugin **Daily notes** creates the
  note first, it stays as it is. The template of your structure is not used then.

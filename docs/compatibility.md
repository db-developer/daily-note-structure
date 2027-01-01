<!-- rollup:hide -->

# Compatibility

[\[README\]](../README.md)

<!-- rollup:end -->

How Daily Note Structure works together with other plugins, and what you should know about it.

## Tested

Tested with Obsidian 1.16.2:

| Plugin | Version | Together with this plugin |
| --- | --- | --- |
| [Folder notes](https://community.obsidian.md/plugins/folder-notes) | 1.8.33 | A click on a folder opens its note, e.g. `2026/2026.md`. The option **Storage location** has to be **Inside the folder**. |
| [Templater](https://community.obsidian.md/plugins/templater-obsidian) | 2.27.0 | Carries out the commands of a template in the new note. Its option **Trigger Templater on new file creation** has to be on, also after an update, see [settings of Templater](#settings-of-templater). |

## Good to know

### Template folder

This plugin suggests the templates of one folder. If Templater is enabled and has a template
folder, it is this one. Otherwise, it is the folder of the core plugin **Templates**. In both
plugins, the setting is called **Template folder location**.

### Settings of Templater

Templater carries out the commands in a new note only with these settings. Otherwise, they
stay in the note as text:

- **Trigger Templater on new file creation** is on. This option applies only to the device on
  which you set it, so switch it on on each of your devices. Check it after an update from an
  older version of Templater: it can be off then, although it was on before. As long as it is
  off, the settings of this plugin say so in yellow below the template folder.
- **Only trigger for files matching a template rule** is off.
- **Template matching mode** is **None** if one of your templates consists of properties only.
  In the other modes, Templater treats such a note as empty.

### Hide the icon of the daily note

Obsidian has an icon of its own for the daily note. If you only use your structure, you can
hide it:

1. Open **Settings → Interface → Ribbon menu configuration**.
2. Switch off **Open today's daily note**.

## Better not

- **Have folder notes created by two plugins.** If the option **Auto-create on folder
  creation** of Folder notes is on, it creates an empty note first. The template of your
  structure is not used then.
- **Create the same daily note in two ways.** If the core plugin **Daily notes** creates the
  note first, it stays as it is. The template of your structure is not used then.

/**
 *  src/lib/i18n/de.ts: ts-notes-daily-note-structure
 *
 *  German texts.
 *
 *  @module ts-notes-daily-note-structure/i18n/de
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #8 Add ESLint and a type check
 *  - #13 The first click after the installation shows an error
 *  - #15 Rework the settings page
 *  - #17 Remove unused code and translate the German comments
 *  - #18 Add file headers and doc comments to all source files
 *  - #25 Restructure the README
 *  - #40 Add a tab for compatibility and show the README offline
 *  - #44 Select the language for the names of folders and notes
 *  - #57 Select the daily note of the structure
 *  - #59 Reset the daily note and select a folder note as the daily note
 *  - #61 Use the template folder of Templater or Obsidian
 *  - #65 Say in the settings if Templater ignores new notes
 *  - #66 Open the daily note after a click on the icon
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import type { I18NResource  } from "ts-obsidian-i18n";
import type { I18NKeyMap    } from "./types";
import      { rollupReplace } from "../utils";

// The help texts of the settings; Rollup puts the files in `docs/` here.
const COMPATIBILITY      = rollupReplace( __PLUGIN_SETTINGS_COMPATIBILITY_DE__,      "Compatibility DE" );
const NAMEPATTERN_CTXHLP = rollupReplace( __PLUGIN_SETTINGS_NAMEPATTERN_CTXHLP_DE__, "Name Pattern DE" );
const TEMPLATE_CTXHLP    = rollupReplace( __PLUGIN_SETTINGS_TEMPLATE_CTXHLP_DE__,    "Template DE"     );
const TYPE_CTXHLP        = rollupReplace( __PLUGIN_SETTINGS_TYPE_CTXHLP_DE__,        "Type DE"         );

/**
 *  The German texts by key.
 */
export const de: I18NResource<I18NKeyMap> = {
  "error.fail.create.file": "Die folgende Datei konnte nicht erzeugt werden:",
  "error.fail.create.file.content": "Eine Datei wurde ohne Inhalt erstellt.",
  "error.fail.create.folder": "Der folgende Ordner konnte nicht erzeugt werden:",
  "error.fail.parse.settings.structure": "Das Parsen der in den Plugin-Settings festgelegten Struktur schlug fehl.",
  "error.fail.open.file": "Die folgende Datei konnte nicht geöffnet werden:",
  "error.missing.template.file": "Das folgende Template fehlt:",
  "error.settings.structure.unknown.type": "Die Eigenschaft 'structure' in den Plugin-Einstellungen enthält einen unbekannten 'type'.",
  "error.settings.structure.must.be.array": "Die Eigenschaft 'structure' in den Plugin-Einstellungen muss ein Array enthalten.",
  "error.save": "Die Einstellungen konnten nicht gespeichert werden.",
  "settings.tab.structure": "Struktur",
  "settings.tab.compatibility": "Kompatibilität",
  "settings.tab.info": "Info",
  "structure.intro": "Ein Klick auf das Symbol in der Seitenleiste legt diese Ordner und Dateien an, soweit sie noch fehlen.",
  "structure.today": "Heute",
  "structure.empty": "Noch keine Einträge",
  "structure.damaged": "Die gespeicherte Struktur ist beschädigt und kann nicht angezeigt werden. Kopiere den Text, wenn du ihn noch brauchst, bevor du sie zurücksetzt.",
  "daily.name": "Daily Note",
  "daily.missing": "Noch keine Daily Note markiert",
  "daily.select": "Als Daily Note markieren",
  "daily.reset": "Markierung aufheben",
  "language.name": "Sprache und Formatierung",
  "language.desc": "Gilt für die Namen von Monaten und Tagen und für die Wochen {{w}} und {{ww}}.",
  "language.obsidian": "Wie Obsidian",
  "language.hint.obsidian": "Wenn du die Sprache von Obsidian änderst, bekommen neue Ordner und Notizen Namen in der neuen Sprache und entstehen neben den vorhandenen.",
  "language.hint.selected": "Wenn du hier eine andere Sprache auswählst, bekommen neue Ordner und Notizen Namen in der neuen Sprache und entstehen neben den vorhandenen.",
  "templates.name": "Vorlagenordner",
  "templates.missing": "Fehlt!",
  "templates.templater.off": "Templater ist für neue Notizen ausgeschaltet. Schalte in seinen Einstellungen 'Trigger Templater on new file creation' ein.",
  "templates.problem.none": "Es gibt keinen Vorlagenordner. Bitte lege ihn in den Einstellungen von Templater oder des Obsidian-Plugins 'Vorlagen' fest.",
  "templates.problem.missing": "Den folgenden Vorlagenordner gibt es nicht:",
  "templates.problem.empty": "Der folgende Vorlagenordner enthält keine Notiz:",
  "button.add.file": "Datei hinzufügen",
  "button.add.folder": "Ordner hinzufügen",
  "button.reset": "Struktur zurücksetzen",
  "button.discard": "Verwerfen",
  "entry.add": "Eintrag in diesem Ordner hinzufügen",
  "entry.up": "Nach oben",
  "entry.down": "Nach unten",
  "entry.edit": "Bearbeiten",
  "entry.remove": "Löschen",
  "entry.remove.blocked": "Nur leere Ordner lassen sich löschen",
  "entry.expand": "Aufklappen",
  "entry.collapse": "Zuklappen",
  "entry.template.missing": "Diese Vorlage gibt es nicht mehr:",
  "modal.title": "Eintrag",
  "modal.hint": "Schließen speichert den Eintrag, Esc verwirft die Änderungen.",
  "modal.hint.mobile": "Schließen speichert den Eintrag, \"Verwerfen\" verwirft die Änderungen.",
  "field.type.name": "Art",
  "field.type.desc": "Ein Ordner kann weitere Einträge enthalten.",
  "field.type.locked": "Dieser Ordner enthält Einträge und bleibt deshalb ein Ordner.",
  "field.type.folder": "Ordner",
  "field.type.file": "Datei",
  "field.name.name": "Name",
  "field.name.desc": "Ohne Endung. Die Platzhalter in {{…}} werden durch das Datum ersetzt.",
  "field.template.name": "Vorlage",
  "field.template.placeholder": "Notiz suchen",
  "field.template.placeholder.none": "Keine Vorlagen",
  "field.template.remove": "Vorlage entfernen",
  "field.template.desc.file": "Ihr Inhalt kommt in die neue Datei. Leer: die Datei bleibt leer.",
  "field.template.desc.folder": "Aus ihr entsteht eine Notiz mit dem Namen des Ordners. Leer: der Ordner bekommt keine Notiz.",
  "placeholder.year": "Jahr",
  "placeholder.month": "Monat",
  "placeholder.month.name": "Monatsname",
  "placeholder.week": "Woche",
  "placeholder.day": "Tag",
  "placeholder.day.name": "Wochentag",
  "problem.name.missing": "Bitte gib einen Namen ein.",
  "problem.name.placeholder": "Der Name enthält einen unbekannten Platzhalter. Jeder braucht eigene Klammern, z. B. {{YYYY}}-{{MM}}.",
  "problem.name.characters": "Der Name darf nicht mit einem Punkt beginnen und keines dieser Zeichen enthalten: \\ / : * ? \" < > |",
  "problem.template.missing": "Diese Notiz gibt es nicht. Bitte wähle eine aus der Liste oder leere das Feld.",
  "info.version": "Version",
  "info.author": "Von",
  "info.documentation": "Dokumentation",
  "info.readme": "README auf GitHub",
  "help.namepattern": NAMEPATTERN_CTXHLP,
  "help.namepattern.title": "Namen und Platzhalter",
  "help.type": TYPE_CTXHLP,
  "help.type.title": "Ordner und Dateien",
  "help.template": TEMPLATE_CTXHLP,
  "help.template.title": "Vorlagen",
  "help.readme.title": "README (englisch)",
  "help.compatibility": COMPATIBILITY,
  "info.settings.structure.missing": "Es ist noch keine Struktur festgelegt. Bitte lege sie zuerst in den Einstellungen des Plugins an.",
  "tooltip.create.daily.note.structure": "Erzeuge eine 'Daily Note' mit Ordnerstruktur"
};

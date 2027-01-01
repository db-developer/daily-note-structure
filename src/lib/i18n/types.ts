import "ts-obsidian-i18n";

/**
 * Compile-time registry of all valid i18n translation keys.
 *
 * This object lists **all translation keys** used in the plugin.
 * The values are markers (`true`) and have **no runtime meaning**.
 *
 * It is primarily used for:
 * 1. Deriving the TypeScript type `I18NKeyMap` via `typeof I18NKeys`.
 * 2. Ensuring that all i18n resources provide a translation for each key.
 *
 * Example usage:
 * ```ts
 * import type { I18NKeyMap } from './types';
 *
 * type Key = keyof I18NKeyMap; // "error.fail.create.file" | "header.ribbons.and.buttons" | ...
 * ```
 */
export const I18NKeys = {
  "error.fail.create.file": true,
  "error.fail.create.file.content": true,
  "error.fail.create.folder": true,
  "error.fail.parse.settings.structure": true,
  "error.missing.template.file": true,
  "error.settings.structure.unknown.type": true,
  "error.settings.structure.must.be.array": true,
  "error.save": true,
  "settings.tab.structure": true,
  "settings.tab.info": true,
  "structure.intro": true,
  "structure.today": true,
  "structure.empty": true,
  "structure.damaged": true,
  "button.add.file": true,
  "button.add.folder": true,
  "button.reset": true,
  "button.discard": true,
  "entry.add": true,
  "entry.up": true,
  "entry.down": true,
  "entry.edit": true,
  "entry.remove": true,
  "entry.remove.blocked": true,
  "entry.expand": true,
  "entry.collapse": true,
  "entry.template": true,
  "entry.foldernote": true,
  "modal.title": true,
  "modal.hint": true,
  "modal.hint.mobile": true,
  "field.type.name": true,
  "field.type.desc": true,
  "field.type.locked": true,
  "field.type.folder": true,
  "field.type.file": true,
  "field.name.name": true,
  "field.name.desc": true,
  "field.template.name": true,
  "field.template.placeholder": true,
  "field.template.desc.file": true,
  "field.template.desc.folder": true,
  "placeholder.year": true,
  "placeholder.month": true,
  "placeholder.month.name": true,
  "placeholder.week": true,
  "placeholder.day": true,
  "placeholder.day.name": true,
  "problem.name.missing": true,
  "problem.name.placeholder": true,
  "problem.name.characters": true,
  "problem.template.missing": true,
  "info.version": true,
  "info.author": true,
  "info.repository": true,
  "help.namepattern": true,
  "help.type": true,
  "help.template": true,
  "help.ribbons": true,
  "info.settings.structure.missing": true,
  "tooltip.create.daily.note.structure": true
} as const;

/**
 * TypeScript type representing all valid i18n translation keys.
 *
 * This type is derived from `I18NKeys` and includes **exactly the same keys**.
 * It is used for compile-time type checking, ensuring that:
 * - all language resources provide translations for every key, and
 * - only valid keys can be passed to translation functions.
 *
 * Example usage:
 * ```ts
 * import type { I18NKeyMap } from './types';
 * type Key = keyof I18NKeyMap; // "error.fail.create.file" | "header.ribbons.and.buttons" | ...
 * ```
 */
export type I18NKeyMap = typeof I18NKeys;

/**
 * Module augmentation for `ts-obsidian-i18n` to register the plugin's translation keys.
 *
 * This declares that the external module now includes the `I18NKeyMap` type,
 * which corresponds to all keys defined in `I18NKeys`.
 * It enables TypeScript to enforce key-safety when using i18n functions
 * provided by `ts-obsidian-i18n`.
 *
 * Example usage:
 * ```ts
 * import type { I18NKey, I18NResourcesByLang } from 'ts-obsidian-i18n';
 *
 * const key: I18NKey<I18NKeyMap> = "error.fail.create.file"; // ✅ allowed
 * const wrong: I18NKey<I18NKeyMap> = "not.a.key";            // ❌ TypeScript error
 * ```
 */
declare module "ts-obsidian-i18n" {
  type I18NKeyMap = typeof I18NKeys;
}
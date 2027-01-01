/**
 *  src/test/__mocks__/dom.ts: ts-notes-daily-note-structure
 *
 *  The methods Obsidian adds to the elements of the DOM, as far as the tested
 *  parts of the plugin use them.
 *
 *//*
 *  Issues:
 *  - #12 A changed template is lost if nothing else is changed
 *  - #14 Update ts-obsidian-i18n, ts-obsidian-plugin and ts-obsidian-ui-settings
 *  - #15 Rework the settings page
 *  - #16 Cover the settings page and the plugin class with tests
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
// What an element can get when it is created.
interface ElementInfo { cls?: string; text?: string; type?: string; value?: string; placeholder?: string; href?: string }

/**
 *  Adds an element as the last child.
 *
 *  @param this - The parent of the new element.
 *  @param tag - The name of the tag.
 *  @param info - Class, text and properties of the element.
 *
 *  @returns The new element.
 *
 *  @issues #12
 */
function createEl(this: Node, tag: string, { cls = "", text = "", ...properties }: ElementInfo = {}): HTMLElement {
  const element = document.createElement(tag);

  element.className   = cls;
  element.textContent = text;
  Object.assign(element, properties);

  this.appendChild(element);
  return element;
}

/**
 *  Installs the methods; called once by the replacement of the API.
 *
 *  @issues #12
 */
export function installDomMethods(): void {
  Object.assign(HTMLElement.prototype, {
    createEl,

    // The window of the element; the tests have only one.
    win: window,

    /**
     *  Adds a `<div>` as the last child.
     *
     *  @param this - The parent of the new element.
     *  @param info - Class and text of the element.
     *
     *  @returns The new element.
     *
     *  @issues #12
     */
    createDiv(this: Node, info?: ElementInfo) { return createEl.call(this, "div", info); },

    /**
     *  Adds a `<span>` as the last child.
     *
     *  @param this - The parent of the new element.
     *  @param info - Class and text of the element.
     *
     *  @returns The new element.
     *
     *  @issues #12
     */
    createSpan(this: Node, info?: ElementInfo) { return createEl.call(this, "span", info); },

    /**
     *  Removes the content of the element.
     *
     *  @param this - The element.
     *
     *  @issues #12
     */
    empty(this: HTMLElement) { this.replaceChildren(); },

    /**
     *  Replaces the content of the element with a text.
     *
     *  @param this - The element.
     *  @param text - The text.
     *
     *  @issues #16
     */
    setText(this: HTMLElement, text: string) { this.textContent = text; },

    /**
     *  Adds a text behind the content of the element.
     *
     *  @param this - The element.
     *  @param text - The text.
     *
     *  @issues #16
     */
    appendText(this: HTMLElement, text: string) { this.append(text); },

    /**
     *  Adds a class to the element.
     *
     *  @param this - The element.
     *  @param name - The name of the class.
     *
     *  @issues #12
     */
    addClass(this: HTMLElement, name: string) { this.classList.add(name); },

    /**
     *  Removes a class from the element.
     *
     *  @param this - The element.
     *  @param name - The name of the class.
     *
     *  @issues #14
     */
    removeClass(this: HTMLElement, name: string) { this.classList.remove(name); },

    /**
     *  Shows or hides the element.
     *
     *  @param this - The element.
     *  @param show - Whether the element is shown.
     *
     *  @issues #12
     */
    toggle(this: HTMLElement, show: boolean) { this.hidden = !show; }
  });
}

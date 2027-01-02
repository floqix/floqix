import type { DevTools } from '../dev-tools/devTools.ts';
import type { Modifiers } from './interfaces/Modifiers.ts';

// A key as the DevTools protocol presses it (Input.dispatchKeyEvent): its key and code, as
// the page's key events have them, Windows' number for it, and the text it types, if any.
type Key = { key: string; code: string; keyCode: number; text?: string };

// The page's keyboard, as the DevTools protocol works it: keys pressed by name, with
// others held, text typed as a keyboard's input method types it, and an image pasted.
export class Keyboard {
  // The keys the tests press by name, as Chromium's own US layout has them.
  private static readonly KEYS = new Map<string, Key>([
    ['Enter', { key: 'Enter', code: 'Enter', keyCode: 13, text: '\r' }],
    ['Escape', { key: 'Escape', code: 'Escape', keyCode: 27 }],
    ['Tab', { key: 'Tab', code: 'Tab', keyCode: 9 }],
    ['Backspace', { key: 'Backspace', code: 'Backspace', keyCode: 8 }],
    ['Delete', { key: 'Delete', code: 'Delete', keyCode: 46 }],
    ['ArrowUp', { key: 'ArrowUp', code: 'ArrowUp', keyCode: 38 }],
    ['ArrowDown', { key: 'ArrowDown', code: 'ArrowDown', keyCode: 40 }],
    ['ArrowLeft', { key: 'ArrowLeft', code: 'ArrowLeft', keyCode: 37 }],
    ['ArrowRight', { key: 'ArrowRight', code: 'ArrowRight', keyCode: 39 }],
    ['Home', { key: 'Home', code: 'Home', keyCode: 36 }],
    ['End', { key: 'End', code: 'End', keyCode: 35 }],
  ]);

  // How often a keyboard repeats a key that's held down for about half a second.
  private static readonly REPEATS = 10;

  private readonly page: DevTools;

  constructor(page: DevTools) {
    this.page = page;
  }

  // Presses a key, by its name in KEYS, or a letter or a digit, with the modifiers held.
  async press(name: string, modifiers: Modifiers = {}) {
    await this.dispatch(name, modifiers, 0);
  }

  // Holds a key down, by its name as press takes it, so that the keyboard repeats it, then
  // lets go.
  async hold(name: string) {
    await this.dispatch(name, {}, Keyboard.REPEATS);
  }

  // Types text into what has the focus, as one input, as a keyboard's input method does.
  async type(text: string) {
    await this.page.send('Input.insertText', { text });
  }

  // Pastes an image into what has the focus, as when a screenshot on the clipboard is
  // pasted: name, its file's name, and png, the image. What has the focus gets it as the
  // paste event a paste would send, made in the page, as the DevTools protocol can't put
  // an image on the clipboard without putting it on the system's.
  async pasteImage(name: string, png: Buffer) {
    await this.page.evaluate(`(() => {
      const bytes = Uint8Array.from(atob(${JSON.stringify(png.toString('base64'))}), (character) => character.charCodeAt(0));
      const data = new DataTransfer();
      data.items.add(new File([bytes], ${JSON.stringify(name)}, { type: 'image/png' }));
      return document.activeElement.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
    })()`);
  }

  private async dispatch(name: string, modifiers: Modifiers, repeats: number) {
    const key = Keyboard.KEYS.get(name) ?? Keyboard.character(name);
    const text = Keyboard.typed(key, modifiers);
    const pressed = { key: key.key, code: key.code, windowsVirtualKeyCode: key.keyCode, modifiers: Keyboard.held(modifiers) };
    const down = { type: text ? 'keyDown' : 'rawKeyDown', ...pressed, ...(text && { text, unmodifiedText: text }) };
    await this.page.send('Input.dispatchKeyEvent', down);
    for (const _ of Array(repeats)) await this.page.send('Input.dispatchKeyEvent', { ...down, autoRepeat: true });
    await this.page.send('Input.dispatchKeyEvent', { type: 'keyUp', ...pressed });
  }

  // The modifiers held, as the protocol says them: a bit for each.
  static held(modifiers: Modifiers) {
    return (modifiers.alt ? 1 : 0) | (modifiers.ctrl ? 2 : 0) | (modifiers.meta ? 4 : 0) | (modifiers.shift ? 8 : 0);
  }

  // The text key types with the modifiers held: none for a letter with Ctrl, Alt or Cmd,
  // as it's a shortcut then.
  private static typed(key: Key, modifiers: Modifiers) {
    return (modifiers.ctrl || modifiers.alt || modifiers.meta) && key.text !== '\r' ? undefined : key.text;
  }

  // A letter's key, such as b for Ctrl+Shift+B, or a digit's, on the row above the
  // letters, such as 1, with its text when it types one.
  private static character(name: string): Key {
    if (/^\d$/.test(name)) return { key: name, code: `Digit${name}`, keyCode: name.charCodeAt(0), text: name };
    if (!/^[a-z]$/i.test(name)) throw new Error(`There's no key named ${name}.`);
    const upper = name.toUpperCase();
    return { key: name, code: `Key${upper}`, keyCode: upper.charCodeAt(0), text: name };
  }
}

import { setTimeout as sleep } from 'node:timers/promises';
import type { DevTools } from '../dev-tools/devTools.ts';
import type { Modifiers } from './interfaces/Modifiers.ts';
import { Keyboard } from './keyboard.ts';
import { LeftButton } from './mouse-buttons/leftButton.ts';
import type { MouseButton } from './mouse-buttons/mouseButton.ts';

// The page's mouse, as the DevTools protocol works it: moved, clicked and dragged as a
// hand does, and files dropped with it, as from the system's file manager. It keeps which
// buttons it holds down, as each of its events says them.
export class Mouse {
  // How far along a drag each of its moves goes, ten moves a tenth of the way each, as a
  // hand drags, and how long a move takes, a frame.
  private static readonly DRAG_MOVES = Array.from({ length: 10 }, (_, index) => (index + 1) / 10);
  private static readonly MOVE_MS = 16;
  private static readonly LEFT = new LeftButton();

  private readonly page: DevTools;
  // The buttons held down, as the protocol says them (see MouseButton.bit).
  private buttons = 0;

  constructor(page: DevTools) {
    this.page = page;
  }

  async move(x: number, y: number) {
    await this.send('mouseMoved', x, y);
  }

  // Clicks at x and y: with button, the left one unless it says another, once, or twice for
  // count 2, and with the modifiers held.
  async click(x: number, y: number, { button = Mouse.LEFT, count = 1, modifiers = {} }: { button?: MouseButton; count?: number; modifiers?: Modifiers } = {}) {
    await this.move(x, y);
    // A double click is a click, then a second, which the mouse counts as one.
    for (const clickCount of count === 2 ? [1, 2] : [1]) {
      await this.send('mousePressed', x, y, { button, clickCount, modifiers });
      await this.send('mouseReleased', x, y, { button, clickCount, modifiers });
    }
  }

  // Drags from where from says by x and y of by, in pixels, holding the left button down
  // until the end, where beforeDrop, if given, happens before it lets go, such as a key
  // pressed in the middle of a drag.
  async drag(from: { x: number; y: number }, by: { x: number; y: number }, beforeDrop?: () => Promise<void>) {
    await this.startDrag(from, by);
    await beforeDrop?.();
    await this.send('mouseReleased', from.x + by.x, from.y + by.y, { button: Mouse.LEFT, clickCount: 1 });
  }

  // Starts that drag, and holds the button down at its end.
  async startDrag({ x, y }: { x: number; y: number }, by: { x: number; y: number }) {
    await this.move(x, y);
    await this.send('mousePressed', x, y, { button: Mouse.LEFT, clickCount: 1 });
    for (const part of Mouse.DRAG_MOVES) {
      // Each says the button held, as a mouse's moves do, or Chromium takes the drag for
      // over and lets go of the element that holds the pointer (pointer capture).
      await this.send('mouseMoved', x + by.x * part, y + by.y * part, { button: Mouse.LEFT });
      await sleep(Mouse.MOVE_MS);
    }
  }

  // Drops files, each by its path, at x and y, as when they're dragged there from the
  // system's file manager.
  async dropFiles(x: number, y: number, files: string[]) {
    const data = { items: [], files, dragOperationsMask: 1 };
    for (const type of ['dragEnter', 'dragOver', 'drop']) await this.page.send('Input.dispatchDragEvent', { type, x, y, data });
  }

  // Sends a mouse event of type at x and y, for button and its click count, with the
  // modifiers held, and the buttons held down after it.
  private async send(type: string, x: number, y: number, { button, clickCount, modifiers = {} }: { button?: MouseButton; clickCount?: number; modifiers?: Modifiers } = {}) {
    if (button && type === 'mousePressed') this.buttons |= button.bit;
    if (button && type === 'mouseReleased') this.buttons &= ~button.bit;
    await this.page.send('Input.dispatchMouseEvent', {
      type,
      x,
      y,
      modifiers: Keyboard.held(modifiers),
      buttons: this.buttons,
      ...(button && { button: button.name }),
      ...(clickCount && { clickCount }),
    });
  }
}

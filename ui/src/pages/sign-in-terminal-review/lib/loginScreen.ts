import { useEffect, useRef } from 'react';
import { FitAddon } from '@xterm/addon-fit';
import { Terminal } from '@xterm/xterm';
import type { TerminalScreen } from './interfaces/TerminalScreen.ts';
import type { MockSignIn } from './mockSignIn.ts';
import { Palette } from './palette.ts';

// The screen of the terminal that signs Claude in: xterm.js, in an element of the page, as
// wide as that element and as many lines tall as it's asked to be. Its text is the text
// style of the element, and its colours are the app's (Palette). A click on claude's link
// opens it, and what you type or paste goes to claude.
//
// It takes a terminal's keys but for those the app needs, so the keyboard isn't trapped in
// it: Tab goes on to the next control, Escape closes the dialog it's in, Ctrl+C with text
// selected copies it, and Ctrl+V pastes, as a right-click does.
export class LoginScreen implements TerminalScreen {
  private readonly terminal = new Terminal({
    cursorBlink: true,
    convertEol: true,
    scrollback: 200,
    // How wide its scrollbar is, as xterm.js keeps the two side by side.
    overviewRuler: { width: 8 },
    theme: Palette.terminal(),
    linkHandler: { activate: () => this.signIn.openPage() },
  });
  private readonly fit = new FitAddon();
  private readonly holder: HTMLElement;
  private readonly signIn: MockSignIn;
  private readonly rows: number;
  private readonly resizing = new ResizeObserver(() => this.refit());
  private readonly disconnect: () => void;

  // A ref for the element to show signIn's terminal in, rows lines tall.
  static useLoginScreen(signIn: MockSignIn, rows: number) {
    const holderRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      const holder = holderRef.current;
      if (!holder) return undefined;
      let screen: LoginScreen | undefined;
      let gone = false;
      // xterm.js measures its letters as it opens, so their font has to be there first.
      const { fontSize, fontFamily } = getComputedStyle(holder);
      void document.fonts.load(`${fontSize} ${fontFamily}`).then(() => {
        if (!gone) screen = new LoginScreen(holder, signIn, rows);
      });
      return () => {
        gone = true;
        screen?.close();
      };
    }, [signIn, rows]);

    return holderRef;
  }

  private constructor(holder: HTMLElement, signIn: MockSignIn, rows: number) {
    this.holder = holder;
    this.signIn = signIn;
    this.rows = rows;
    this.takeTextStyle();
    this.terminal.loadAddon(this.fit);
    this.terminal.open(holder);
    this.fitWidth();
    this.resizing.observe(holder);
    this.terminal.onData(signIn.type);
    this.terminal.attachCustomKeyEventHandler(this.takesKey);
    holder.addEventListener('paste', this.handlePaste, true);
    holder.addEventListener('contextmenu', this.handlePaste);
    this.disconnect = signIn.connect(this);
  }

  print(text: string) {
    this.terminal.write(text);
  }

  focus() {
    this.terminal.focus();
  }

  close() {
    this.disconnect();
    this.resizing.disconnect();
    this.holder.removeEventListener('paste', this.handlePaste, true);
    this.holder.removeEventListener('contextmenu', this.handlePaste);
    this.terminal.dispose();
  }

  // Whether the terminal takes a key, rather than leaving it to the page.
  private readonly takesKey = (event: KeyboardEvent) => {
    if (event.key === 'Tab' || event.key === 'Escape') return false;
    if (!event.ctrlKey && !event.metaKey) return true;
    if (event.key === 'v') return false;
    return !(event.key === 'c' && this.terminal.hasSelection());
  };

  // Pastes what you copied in the mock browser, and never the real clipboard.
  private readonly handlePaste = (event: Event) => {
    event.preventDefault();
    event.stopPropagation();
    this.terminal.paste(this.signIn.clipboard());
  };

  // As many columns as the element has room for.
  private fitWidth() {
    const room = this.fit.proposeDimensions();
    if (room && room.cols > 0) this.terminal.resize(room.cols, this.rows);
  }

  // Fits the terminal to the element once its width has changed, and shows what it printed
  // again, as xterm.js leaves the line the cursor is on wrapped as it was.
  private refit() {
    const before = this.terminal.cols;
    this.fitWidth();
    if (this.terminal.cols === before) return;
    this.terminal.reset();
    this.terminal.write(this.signIn.output());
  }

  // Draws the text in the element's own text style. xterm.js takes a line's height as a
  // multiple of the font's own, which is that of a line with no height set.
  private takeTextStyle() {
    const style = getComputedStyle(this.holder);
    const line = document.createElement('div');
    line.textContent = 'W';
    line.style.lineHeight = 'normal';
    this.holder.append(line);
    // As laid out, so a dialog that zooms in as it opens doesn't change it.
    const ownHeight = Number.parseFloat(getComputedStyle(line).height);
    line.remove();
    this.terminal.options.fontFamily = style.fontFamily;
    this.terminal.options.fontSize = Number.parseFloat(style.fontSize);
    this.terminal.options.lineHeight = Math.max(1, Number.parseFloat(style.lineHeight) / ownHeight);
  }
}

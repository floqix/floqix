import { useEffect, useState, useSyncExternalStore } from 'react';
import type { SignInView } from './interfaces/SignInView.ts';
import type { TerminalScreen } from './interfaces/TerminalScreen.ts';

// Which account claude signs in with: a Claude subscription, as claude auth login does
// unless it's told otherwise, or the Anthropic Console, with --console.
export type AccountKind = 'subscription' | 'console';

// Where a sign-in has got to: not started, as the demo hasn't been seen yet; installing
// Claude Code; starting claude auth login; waiting for you to open its link; waiting for
// the code, once you have; checking the code; ended without signing in; or signed in.
export type SignInStep = 'idle' | 'installing' | 'starting' | 'link' | 'code' | 'checking' | 'ended' | 'signed-in';

// Which code you copy from the mock of Claude's page: the one it shows, half of it, as when
// you miss some of it, or one that has expired.
export type CodeKind = 'whole' | 'half' | 'expired';

// A mock of signing Claude in in the app's container, for the demos: the terminal that
// Anthropic's installer and claude auth login run in, your browser with Claude's page, and
// the clipboard between the two. What it prints is what the installer and claude 2.1.352
// printed in a container of the app's in December 2026, but for the link and the code,
// which are made up. It runs nothing, reaches nothing and signs in nowhere, and its waits
// are shorter than real ones.
export class MockSignIn {
  // The account the mock browser is signed in to.
  static readonly EMAIL = 'you@example.com';

  // The pages claude's link opens, without what follows the ?.
  static readonly PAGES: Record<AccountKind, string> = {
    subscription: 'https://claude.ai/oauth/authorize',
    console: 'https://platform.claude.com/oauth/authorize',
  };

  private static readonly COMMANDS: Record<AccountKind, string> = { subscription: 'claude auth login', console: 'claude auth login --console' };
  private static readonly INSTALL = 'curl -fsSL https://claude.ai/install.sh | bash';
  private static readonly LINK_END = '?a-made-up-link-for-this-preview-goes-nowhere';
  private static readonly PROMPT = 'Paste code here if prompted > ';

  // Clears the terminal and what it scrolled away, and puts the cursor at its top.
  private static readonly CLEAR = '\x1b[2J\x1b[3J\x1b[H';

  static readonly CODES: Record<CodeKind, string> = {
    whole: 'made-up-code-for-this-preview#signs-in-nowhere',
    half: 'made-up-code-for-th',
    expired: 'an-older-made-up-code#that-has-expired',
  };

  private now: SignInView = MockSignIn.START;
  private readonly listeners = new Set<() => void>();
  private timers: number[] = [];
  // Whether Claude Code has to be installed first.
  private installs: boolean;
  // All the terminal has printed, for a screen that comes later.
  private printed = '';
  private screen: TerminalScreen | undefined;
  // What you've typed at claude's prompt since the last Enter.
  private typed = '';
  // What you copied last in the mock browser, as nothing here reads the real clipboard.
  private copied = '';

  private static get START(): SignInView {
    return { step: 'idle', account: 'subscription', browser: 'closed', windowOpen: false };
  }

  constructor(installs: boolean) {
    this.installs = installs;
  }

  // The sign-in of the demo that calls it, made once for it, which is drawn again as the
  // sign-in moves on.
  static useMockSignIn(installs: boolean) {
    const [signIn] = useState(() => new MockSignIn(installs));
    useSyncExternalStore(signIn.subscribe, signIn.view);
    useEffect(() => signIn.halt, [signIn]);
    return signIn;
  }

  readonly view = () => this.now;

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  // Starts the first command, the first time the demo is seen.
  readonly begin = () => {
    if (this.now.step === 'idle') this.startOver(this.installs);
  };

  // Plays the sign-in from its start, in a container that has Claude Code already, or that
  // it installs it in first (installs).
  readonly startOver = (installs: boolean) => {
    this.halt();
    this.installs = installs;
    this.printed = '';
    this.typed = '';
    this.copied = '';
    this.screen?.print(MockSignIn.CLEAR);
    this.change(MockSignIn.START);
    if (installs) this.install();
    else this.login();
  };

  // Stops whatever is still to come.
  readonly halt = () => {
    for (const timer of this.timers) window.clearTimeout(timer);
    this.timers = [];
  };

  // Shows the terminal on screen, from its first line, until what this gives is called. In
  // a dialog of its own, it has the keyboard from the start.
  connect(screen: TerminalScreen) {
    this.screen = screen;
    screen.print(this.printed);
    if (this.now.windowOpen) screen.focus();
    return () => {
      if (this.screen === screen) this.screen = undefined;
    };
  }

  // Signs in with another account: the claude that waits is stopped, as Ctrl+C does, and
  // runs again with the other option. While Claude Code is still being installed, it's
  // claude's turn later.
  readonly changeAccount = (account: AccountKind) => {
    if (account === this.now.account) return;
    this.change({ account });
    if (this.now.step !== 'installing') this.runAgain();
  };

  // Runs claude auth login again, for a new link.
  readonly runAgain = () => {
    this.halt();
    this.typed = '';
    this.print(this.now.step === 'ended' ? '\n' : '\n\n');
    this.login();
  };

  // You opened claude's link, which opens in the browser.
  readonly openPage = () => {
    if (this.waitsForYou()) this.change({ step: 'code', browser: 'asking' });
  };

  // You agreed to the sign-in on Claude's page, which then shows a code.
  readonly authorize = () => {
    this.change({ browser: 'code' });
  };

  // You copied a code and went back to Floqix, whose terminal has the keyboard.
  readonly copyCode = (kind: CodeKind) => {
    this.copied = MockSignIn.CODES[kind];
    this.closeBrowser();
  };

  readonly closeBrowser = () => {
    this.change({ browser: 'closed' });
    // Once the page has drawn the terminal with nothing over it.
    this.later(60, this.focus);
  };

  readonly focus = () => {
    this.screen?.focus();
  };

  // All the terminal has printed since the sign-in started.
  readonly output = () => this.printed;

  // What a paste in the terminal pastes.
  readonly clipboard = () => this.copied;

  // Takes what you type or paste in the terminal, which claude reads at its prompt alone.
  readonly type = (keys: string) => {
    for (const key of keys) {
      if (this.waitsForYou()) this.press(key);
    }
  };

  readonly openWindow = () => {
    this.change({ windowOpen: true });
  };

  readonly closeWindow = () => {
    this.change({ windowOpen: false });
  };

  private waitsForYou() {
    return this.now.step === 'link' || this.now.step === 'code';
  }

  // Shows a key you pressed as a terminal does, and hands claude the line on Enter.
  private press(key: string) {
    if (key === '\r') {
      this.print('\n\n');
      this.takeCode();
    } else if (key === '\x7f') {
      if (this.typed) this.print('\b \b');
      this.typed = this.typed.slice(0, -1);
    } else if (key === '\x03') {
      this.print('\n');
      this.change({ step: 'ended', ending: 'stopped' });
    } else if (key >= ' ') {
      this.typed += key;
      this.print(key);
    }
  }

  // What claude does with the code you gave it: it asks again when it isn't whole, and ends
  // when Claude's servers reject it.
  private takeCode() {
    const code = this.typed.trim();
    this.typed = '';
    if (!code.includes('#')) {
      this.print(`That doesn't look like the full code. Copy all of it, including the # in the middle.\n${MockSignIn.PROMPT}`);
      return;
    }
    this.change({ step: 'checking' });
    this.later(1100, () => {
      if (code === MockSignIn.CODES.expired) {
        this.print("Couldn't log in: That code wasn't accepted. It may be incomplete, expired, already used, or from an earlier sign-in attempt. Sign in again to get a new code.\n");
        this.change({ step: 'ended', ending: 'rejected' });
      } else {
        this.print('Login successful.\n');
        this.change({ step: 'signed-in' });
      }
    });
  }

  // Runs Anthropic's installer, and claude's sign-in once it's done.
  private install() {
    this.change({ step: 'installing' });
    this.command(MockSignIn.INSTALL);
    this.printLater(500, 'Setting up Claude Code...\n\n');
    this.printLater(800, 'Checking installation…\n');
    this.printLater(1200, MockSignIn.inPlace('Installing Claude Code native build latest…'));
    this.printLater(3400, MockSignIn.inPlace('Setting up launcher and shell integration…'));
    this.printLater(3900, `${MockSignIn.inPlace('✔ Claude Code successfully installed!')}\n  Version: 2.1.352\n\n  Location: ~/.local/bin/claude\n\n\n  Next: Run claude to get started\n\n`);
    // The second space is for the check mark, which is two columns wide, where xterm.js
    // counts one without an addon.
    this.printLater(4200, '✅  Installation complete!\n\n');
    this.later(4600, () => this.login());
  }

  // Runs claude auth login, which prints its link and waits for the code.
  private login() {
    const { account } = this.now;
    const link = `${MockSignIn.PAGES[account]}${MockSignIn.LINK_END}`;
    this.change({ step: 'starting', ending: undefined });
    this.command(MockSignIn.COMMANDS[account]);
    this.printLater(450, 'Opening browser to sign in…\n');
    this.later(700, () => {
      this.print(`If the browser didn't open, visit:\n${MockSignIn.linkTo(link)}\n${MockSignIn.PROMPT}`);
      this.change({ step: 'link' });
    });
  }

  // The line that says what Floqix runs, after a dim $.
  private command(line: string) {
    this.print(`\x1b[2m$\x1b[22m \x1b[1m${line}\x1b[22m\n`);
  }

  // A line in place of the one before it, as the installer says what it's doing.
  private static inPlace(line: string) {
    return `\x1b[1A\x1b[2K${line}\n`;
  }

  // A link as claude prints it, in light blue, which a terminal opens on a click.
  private static linkTo(url: string) {
    return `\x1b]8;;${url}\x07\x1b[94m${url}\x1b[39m\x1b]8;;\x07`;
  }

  private print(text: string) {
    this.printed += text;
    this.screen?.print(text);
  }

  private printLater(after: number, text: string) {
    this.later(after, () => this.print(text));
  }

  private later(after: number, act: () => void) {
    this.timers.push(window.setTimeout(act, after));
  }

  private change(changes: Partial<SignInView>) {
    this.now = { ...this.now, ...changes };
    for (const listener of this.listeners) listener();
  }
}

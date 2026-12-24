import { useEffect, useState, useSyncExternalStore } from 'react';
import { HostLine } from '../../../lib/hostLine.ts';
import type { ConnectionView } from './interfaces/ConnectionView.ts';

// A demo's connection to a mock host, which the app makes by itself: it looks for the host
// from the moment it has an address, then tries to log in again and again until the app's
// command has run there, and then sets the host up. What happens outside the app, such as
// the command running, the demo's own buttons say.
export class MockConnection {
  static readonly ADDRESS = 'devbox.example.com';

  // How often it looks at the time, and how long each part takes, in ms.
  private static readonly TICK_MS = 100;
  private static readonly TYPING_MS = 700;
  private static readonly LOOK_MS = 1600;
  private static readonly LOGIN_MS = 6000;
  private static readonly PAIR_MS = 1300;
  private static readonly TICKED_OFF_MS = 1200;
  private static readonly OVERDUE_MS = 12_000;

  private readonly listeners = new Set<() => void>();
  private address = '';
  private port = '22';
  private commandRan = false;
  private responds = true;
  // When what's typed last changed, when the app next tries to log in, and when it did
  // with the command having run there.
  private lookingSince = 0;
  private loginAt: number | null = null;
  private pairingSince: number | null = null;
  private shown: ConnectionView = this.look();

  // The component's own connection, which goes on while the component is there.
  static useMockConnection() {
    const [connection] = useState(() => new MockConnection());
    useSyncExternalStore(connection.subscribe, connection.view);
    useEffect(() => {
      const timer = window.setInterval(connection.tick, MockConnection.TICK_MS);
      return () => window.clearInterval(timer);
    }, [connection]);
    return connection;
  }

  readonly view = () => this.shown;

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  readonly setAddress = (address: string) => {
    this.address = address;
    this.lookAgain();
  };

  readonly setPort = (port: string) => {
    this.port = port;
    this.lookAgain();
  };

  readonly runCommand = () => {
    this.commandRan = true;
    this.tick();
  };

  readonly setResponds = (responds: boolean) => {
    this.responds = responds;
    this.lookAgain();
  };

  // Tries to log in now rather than when it next would.
  readonly checkNow = () => {
    if (this.loginAt !== null) this.loginAt = performance.now();
    this.tick();
  };

  readonly startOver = () => {
    this.address = '';
    this.port = '22';
    this.commandRan = false;
    this.responds = true;
    this.lookAgain();
  };

  private lookAgain() {
    this.lookingSince = performance.now();
    this.loginAt = null;
    this.pairingSince = null;
    this.tick();
  }

  private readonly tick = () => {
    this.logIn();
    const next = this.look();
    if (JSON.stringify(next) === JSON.stringify(this.shown)) return;
    this.shown = next;
    for (const listener of this.listeners) listener();
  };

  // Tries to log in when it's time to, which works once the command has run there.
  private logIn() {
    const now = performance.now();
    if (!this.isValid() || !this.responds || this.pairingSince !== null || now - this.lookingSince < MockConnection.TYPING_MS + MockConnection.LOOK_MS) return;
    this.loginAt ??= now;
    if (now < this.loginAt) return;
    if (this.commandRan) this.pairingSince = now;
    else this.loginAt = now + MockConnection.LOGIN_MS;
  }

  private look(): ConnectionView {
    const now = performance.now();
    const waited = now - this.lookingSince;
    const paired = this.pairingSince === null ? null : now - this.pairingSince - MockConnection.PAIR_MS;
    const setup = paired === null ? null : (paired - MockConnection.TICKED_OFF_MS) / 1000;
    return {
      address: this.address,
      port: this.port,
      valid: this.isValid(),
      commandRan: this.commandRan,
      responds: this.responds,
      found: this.isValid() && waited >= MockConnection.TYPING_MS ? this.foundAfter(waited, paired) : undefined,
      overdue: waited > MockConnection.OVERDUE_MS,
      nextLogin: this.loginAt === null || paired !== null ? null : Math.max(0, Math.ceil((this.loginAt - now) / 1000)),
      setupSeconds: setup === null || setup < 0 ? null : setup,
    };
  }

  private foundAfter(waited: number, paired: number | null): ConnectionView['found'] {
    if (paired !== null) return paired < 0 ? { step: 'pair' } : { step: 'connected', reach: '' };
    if (waited < MockConnection.TYPING_MS + MockConnection.LOOK_MS) return { step: 'look', found: 'looking' };
    return { step: 'look', found: this.responds ? 'unauthorized' : 'no-answer' };
  }

  private isValid() {
    return HostLine.hostOf(this.address.trim()) !== null && HostLine.portOf(this.port) !== null;
  }
}

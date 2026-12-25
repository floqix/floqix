// Runs in the main process (see the top of main.ts): signing Claude in on each host the app
// has (ClaudeSignIn), by the host's ID, as Add a container, Add a host and a chat that finds
// Claude signed out there ask, with Claude Code installed there first. It answers what the
// page asks through window.hosts (see preload.ts): where each sign-in has got to (signIns),
// checking one, installing Claude Code, signing in, and giving claude the code its page
// showed; and it tells the page each time one moves on ('hosts:sign-in'), for whatever
// shows it (see HostSignIns in hostSignIns.ts). A chat's run tells it when the claude there
// says it isn't signed in (signedOut), and when there's none (notInstalled).
//
// Each works over the app's connection to its host (HostConnections), so one is made the
// first time it's asked for, and again once the app reaches the host another way, and
// stopped once the host goes.
//
// claude's page opens in the browser on the local machine, or in an app started with
// --mock-hosts, whose hosts are mocks, in a mock of it (MockBrowser).
import { BrowserWindow } from 'electron';
import type { SignInState } from '../bridge.ts';
import { Bridge } from '../bridge/bridge.main.ts';
import { ExternalLinks } from '../externalLinks.main.ts';
import { HostConnections } from '../host-connections/hostConnections.main.ts';
import { MockHosts } from '../mockHosts.main.ts';
import { SessionStore } from '../../services/sessionStore.main.ts';
import { ClaudeSignIn } from './claude-sign-in/claudeSignIn.main.ts';
import { MockBrowser } from './mockBrowser.main.ts';

export class HostSignIns {
  private static readonly signIns = new Map<number, ClaudeSignIn>();

  // Answers the page from the moment main.ts imports this file. HostConnections, imported
  // above, hears of the page's hosts first, so a host that has gone has no connection by
  // the time its sign-in is let go. What the page sends is checked, as it can't be trusted.
  static {
    Bridge.handle('hosts:sign-ins', () => [...HostSignIns.signIns].map(([id, signIn]): [number, SignInState] => [id, signIn.state()]));
    Bridge.handle('hosts:check-sign-in', (_event, id) => HostSignIns.of(id)?.check());
    Bridge.handle('hosts:install-claude', (_event, id) => void HostSignIns.of(id)?.install());
    Bridge.handle('hosts:sign-in', (_event, id, way) => {
      if (way === 'browser' || way === 'code') HostSignIns.of(id)?.signIn(way);
    });
    Bridge.handle('hosts:give-sign-in-code', (_event, id, code) => {
      if (typeof code === 'string') HostSignIns.of(id)?.giveCode(code);
    });
    SessionStore.onTabs(() => HostSignIns.letGoOfGone());
  }

  // The claude in a chat on the host whose ID is id has just said that it isn't signed in.
  static signedOut(id: number) {
    HostSignIns.of(id)?.signedOut();
  }

  // A chat on the host whose ID is id has just found no Claude Code there.
  static notInstalled(id: number) {
    HostSignIns.of(id)?.notInstalled();
  }

  // The sign-in on the host whose ID is id, over the connection the app has to it now, or
  // undefined when the app has no such host.
  private static of(id: number) {
    const connection = HostConnections.of(id);
    if (!connection) return undefined;
    const now = HostSignIns.signIns.get(id);
    if (now?.connection === connection) return now;
    now?.stop();
    const signIn = new ClaudeSignIn(connection, HostSignIns.openPage, (state) => HostSignIns.tell(id, state));
    HostSignIns.signIns.set(id, signIn);
    return signIn;
  }

  // Stops the sign-ins on hosts the app no longer has.
  private static letGoOfGone() {
    for (const [id, signIn] of HostSignIns.signIns) {
      if (HostConnections.of(id)) continue;
      signIn.stop();
      HostSignIns.signIns.delete(id);
    }
  }

  // Opens a page of claude's sign-in in the browser. A hidden app logs only which page it
  // is, as the rest of its address belongs to that one sign-in.
  private static openPage(url: string) {
    const { origin, pathname } = new URL(url);
    if (MockHosts.ON) void MockBrowser.open(url);
    else ExternalLinks.open(url, `${origin}${pathname}`);
  }

  // Tells every window that the sign-in on the host whose ID is id has got to state.
  private static tell(id: number, state: SignInState) {
    for (const win of BrowserWindow.getAllWindows()) Bridge.send(win.webContents, 'hosts:sign-in', id, state);
  }
}

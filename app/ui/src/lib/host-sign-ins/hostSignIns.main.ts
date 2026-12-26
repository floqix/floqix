// Runs in the main process (see the top of main.ts): signing Claude in on each host the app
// has (ClaudeSignIn), by the host's ID, as the steps that set one up and a chat that finds
// Claude signed out there ask, with Claude Code installed there first. It answers what the
// page asks through window.hosts (see preload.ts): where each sign-in has got to (signIns),
// checking one, installing Claude Code, signing in, and giving claude the code its page
// showed; and it tells the page each time one moves on ('hosts:sign-in'), for whatever
// shows it (see HostSignIns in hostSignIns.ts). A chat's run tells it when the claude there
// says it isn't signed in (signedOut), when there's none (notInstalled), and through the
// sign-in itself (of), when Anthropic refuses the sign-in there, and when Claude has answered
// (see HostHealthSignals). Once it's known how the sign-in there stands, the host has itself
// checked again (see HostHealths), as it may have been unhealthy for want of it, or healthy
// until it went.
//
// Each works through the app's client of its host (HostClients), made the first time it's
// asked for, and stopped once the host goes.
//
// claude's page opens in the browser on the local machine, or in an app started with
// --mock-hosts, whose hosts are mocks, in a mock of it (MockBrowser).
import { BrowserWindow } from 'electron';
import type { SignInState } from '../bridge.ts';
import { Bridge } from '../bridge/bridge.main.ts';
import type { HostClient } from '../host-clients/host-client/hostClient.main.ts';
import { HostClients } from '../host-clients/hostClients.main.ts';
import { HostHealths } from '../host-healths/hostHealths.main.ts';
import { MockHosts } from '../mockHosts.main.ts';
import { SessionStore } from '../../services/session-store/sessionStore.main.ts';
import type { Browser } from './browser/browser.main.ts';
import { MockBrowser } from './browser/mockBrowser.main.ts';
import { RealBrowser } from './browser/realBrowser.main.ts';
import { ClaudeSignIn } from './claude-sign-in/claudeSignIn.main.ts';

export class HostSignIns {
  // Where claude's page opens (see above).
  private static readonly browser: Browser = MockHosts.ON ? new MockBrowser() : new RealBrowser();

  // Where a sign-in stays once it has got there, until it's asked about or signed in again.
  private static readonly SETTLED: SignInState['step'][] = ['signed-in', 'signed-out', 'not-installed'];

  private static readonly signIns = new Map<number, ClaudeSignIn>();

  // Answers the page from the moment main.ts imports this file. HostClients, imported above,
  // hears of the page's hosts first, so a host that has gone has no client by the time its
  // sign-in is let go. What the page sends is checked, as it can't be trusted.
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

  // A chat on the host whose ID is id has just found Claude signed out there.
  static signedOut(id: number) {
    HostSignIns.of(id)?.signedOut();
  }

  // A chat on the host whose ID is id has just found no Claude Code there.
  static notInstalled(id: number) {
    HostSignIns.of(id)?.notInstalled();
  }

  // The sign-in on the host whose ID is id, or undefined when the app has no such host.
  static of(id: number) {
    const client = HostClients.of(id);
    if (!client) return undefined;
    const made = HostSignIns.signIns.get(id);
    if (made) return made;
    const signIn = new ClaudeSignIn(client, HostHealths.refused(), (url) => HostSignIns.browser.open(url), (state) => HostSignIns.tell(client, state));
    HostSignIns.signIns.set(id, signIn);
    return signIn;
  }

  // Stops the sign-ins on hosts the app no longer has.
  private static letGoOfGone() {
    for (const [id, signIn] of HostSignIns.signIns) {
      if (HostClients.of(id)) continue;
      signIn.stop();
      HostSignIns.signIns.delete(id);
    }
  }

  // Tells every window that the sign-in on the host of client has got to state, and once it
  // stays there, has the host check itself.
  private static tell(client: HostClient, state: SignInState) {
    for (const win of BrowserWindow.getAllWindows()) Bridge.send(win.webContents, 'hosts:sign-in', client.host.id, state);
    if (HostSignIns.SETTLED.includes(state.step)) HostHealths.of(client)?.checkNow();
  }
}

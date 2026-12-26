// Runs in the main process (see the top of main.ts): how each host the app has is, by the
// host's ID, the local machine's 0 (see HostHealthMonitor). It answers what the page asks about
// that through window.hosts (see preload.ts): how each is (healths), and checking one now
// (checkHealth); and it tells the page each time one changes ('hosts:health'). What finds out
// that something on a host has gone wrong, or been put right, says so to the host's monitor
// (of), as a chat there does (see HostHealthSignals), and signing Claude in there (see
// HostSignIns).
//
// Each host is watched from the moment the app comes to have it, whether or not anything shows
// how it is, through the app's client of it (see HostClients). The local machine is from the
// first time its host server is needed, for a chat there or as the page has it checked.
import { app, BrowserWindow } from 'electron';
import type { HostHealth } from '../bridge.ts';
import { Bridge } from '../bridge/bridge.main.ts';
import type { HostClient } from '../host-clients/host-client/hostClient.main.ts';
import { HostClients } from '../host-clients/hostClients.main.ts';
import { HostHealthMonitor } from './host-health-monitor/hostHealthMonitor.main.ts';
import { RefusedSignIns } from '../refusedSignIns.main.ts';
import { SessionStore } from '../../services/session-store/sessionStore.main.ts';

export class HostHealths {
  private static readonly monitors = new Map<number, HostHealthMonitor>();
  // The hosts where Claude's sign-in was refused, read the first time they're needed, once the
  // app's data folder is known (see refused).
  private static refusedSignIns: RefusedSignIns | undefined;

  // Answers the page, and watches each host, from the moment main.ts imports this file.
  // HostClients, imported above, hears of the page's hosts first, so a host that has gone has
  // no client by the time its monitor is let go.
  static {
    Bridge.handle('hosts:healths', () => [...HostHealths.monitors].map(([id, monitor]): [number, HostHealth] => [id, monitor.health()]));
    Bridge.handle('hosts:check-health', (_event, id) => HostHealths.checkNow(id));
    HostClients.onClient((client) => HostHealths.watch(client));
    SessionStore.onTabs(() => HostHealths.letGoOfGone());
  }

  // What watches the host of client, or for undefined, the local machine: there's none while
  // the app doesn't have the host, or hasn't needed the local machine's host server.
  static of(client: HostClient | undefined) {
    return HostHealths.monitors.get(client?.host.id ?? HostClients.LOCAL_ID);
  }

  // The hosts where Claude's sign-in was refused, and hasn't worked since.
  static refused() {
    HostHealths.refusedSignIns ??= new RefusedSignIns(app.getPath('userData'));
    return HostHealths.refusedSignIns;
  }

  // Has the host whose ID is id check itself now, as the page asks. The local machine's host
  // server is started for it, which shows as connecting until it has.
  private static checkNow(id: number) {
    if (id === HostClients.LOCAL_ID) HostClients.local().connect(true);
    HostHealths.monitors.get(id)?.checkNow();
  }

  // Watches the host of client, just made, also once the host has moved, as its client moves
  // with it.
  private static watch(client: HostClient) {
    const { id } = client.host;
    const monitor = new HostHealthMonitor(client, HostHealths.refused(), (health) => HostHealths.tell(id, health));
    HostHealths.monitors.set(id, monitor);
    HostHealths.tell(id, monitor.health());
  }

  // Stops watching the hosts the app no longer has.
  private static letGoOfGone() {
    for (const [id, monitor] of HostHealths.monitors) {
      if (id === HostClients.LOCAL_ID || HostClients.of(id)) continue;
      monitor.stop();
      HostHealths.monitors.delete(id);
      HostHealths.refused().remove(id);
    }
  }

  // Tells every window how the host whose ID is id is now.
  private static tell(id: number, health: HostHealth) {
    for (const win of BrowserWindow.getAllWindows()) Bridge.send(win.webContents, 'hosts:health', id, health);
  }
}

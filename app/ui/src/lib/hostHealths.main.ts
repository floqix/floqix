// Runs in the main process (see the top of main.ts): how each host the app has is, by the
// host's ID, the local machine's 0 (see HostHealthMonitor). It answers what the page asks about
// that through window.hosts (see preload.ts): how each is (healths), and checking one now
// (checkHealth); and it tells the page each time one changes ('hosts:health'). What finds out
// that something on a host has gone wrong, or been put right, says so to the host's monitor
// (of), as a chat there does (see HostHealthSignals), and signing Claude in there (see
// HostSignIns).
//
// Each host is watched from the moment the app comes to have it, whether or not anything shows
// how it is, over the app's connection to it (HostConnections). The local machine is from the
// first time its host server is needed, for a chat there or as the page has it checked.
import { app, BrowserWindow } from 'electron';
import type { HostHealth } from './bridge.ts';
import { Bridge } from './bridge/bridge.main.ts';
import { HostConnection } from './host-clients/host-client/host-connection/hostConnection.main.ts';
import { HostConnections } from './host-clients/hostConnections.main.ts';
import { HostHealthMonitor } from './host-health-monitor/hostHealthMonitor.main.ts';
import { RefusedSignIns } from './refusedSignIns.main.ts';
import { SessionStore } from '../services/session-store/sessionStore.main.ts';

export class HostHealths {
  private static readonly monitors = new Map<number, HostHealthMonitor>();
  // The hosts where Claude's sign-in was refused, read the first time they're needed, once the
  // app's data folder is known (see refused).
  private static refusedSignIns: RefusedSignIns | undefined;

  // Answers the page, and watches each host, from the moment main.ts imports this file.
  // HostConnections, imported above, hears of the page's hosts first, so a host that has gone
  // has no connection by the time its monitor is let go.
  static {
    Bridge.handle('hosts:healths', () => [...HostHealths.monitors].map(([id, monitor]): [number, HostHealth] => [id, monitor.health()]));
    Bridge.handle('hosts:check-health', (_event, id) => HostHealths.checkNow(id));
    HostConnections.onConnection((connection) => HostHealths.watch(connection));
    SessionStore.onTabs(() => HostHealths.letGoOfGone());
  }

  // What watches the host that connection reaches, or for undefined, the local machine: there's
  // none while the app doesn't have the host, or hasn't needed the local machine's host server.
  static of(connection: HostConnection | undefined) {
    return HostHealths.monitors.get((connection?.host ?? HostConnection.LOCAL_MACHINE).id);
  }

  // The hosts where Claude's sign-in was refused, and hasn't worked since.
  static refused() {
    HostHealths.refusedSignIns ??= new RefusedSignIns(app.getPath('userData'));
    return HostHealths.refusedSignIns;
  }

  // Has the host whose ID is id check itself now, as the page asks. The local machine's host
  // server is started for it, which shows as connecting until it has.
  private static checkNow(id: number) {
    if (id === HostConnection.LOCAL_MACHINE.id) HostConnections.local().connect(true);
    HostHealths.monitors.get(id)?.checkNow();
  }

  // Watches the host that connection, just made, is to reach, also once the host has moved,
  // as its connection moves with it (see HostConnection.moveTo).
  private static watch(connection: HostConnection) {
    const { id } = connection.host;
    const monitor = new HostHealthMonitor(connection, HostHealths.refused(), (health) => HostHealths.tell(id, health));
    HostHealths.monitors.set(id, monitor);
    HostHealths.tell(id, monitor.health());
  }

  // Stops watching the hosts the app no longer has.
  private static letGoOfGone() {
    for (const [id, monitor] of HostHealths.monitors) {
      if (monitor.connection.isLocal() || HostConnections.of(id)) continue;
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

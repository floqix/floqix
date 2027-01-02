// Runs in the main process (see the top of main.ts): which copy of the app this is, the one
// you work in or a separate one, and what tells the two apart: its data folder, its window's
// title and its ID.
import { app, type BrowserWindow } from 'electron';
import { AppFlags } from '../app-flags/appFlags.main.ts';
import { DataFolder } from './dataFolder.main.ts';
import { InstanceId } from './instanceId.main.ts';

export class AppInstance {
  // --instance=<name> runs a separate copy of the app, called <name>, beside the one you
  // work in, such as to try out new changes while yours runs on undisturbed (`npm run
  // canary` starts one called canary). It keeps everything in a data folder of its own,
  // floqix-<name> beside the app's (in %APPDATA% on Windows): its sessions, settings,
  // window place and the page's storage. So it starts with none of yours and saves nothing
  // over them, and both can run at once. Its window's title ends with its name, such as
  // "Floqix (canary)", to tell the two apart, as in the taskbar. A folder given with
  // --user-data-dir, as Claude's checks give one (see "Checking the app" in the
  // run-floqix skill), is kept, so a check never touches the copy's own folder.
  private static readonly NAME = AppInstance.instanceName();

  // Its ID, once that has been asked for.
  private static instanceId?: string;

  // Gives Electron the data folder, the app's or the copy's, moved over from the app's name
  // before it was Floqix on the first start after the rename (see DataFolder).
  static setDataFolder() {
    if (app.commandLine.hasSwitch('user-data-dir')) return;
    app.setPath('userData', DataFolder.take(app.getPath('appData'), app.name, AppInstance.NAME));
  }

  // The ID that tells this copy from every other (see InstanceId), such as in the .floqix folder that
  // versions 1.11.0 and 1.12.0 wrote in a project, which the apps on several machines may have used (see
  // CopyRecords in app/host/src/floqix-folder/).
  static id() {
    AppInstance.instanceId ??= InstanceId.inFolder(app.getPath('userData'));
    return AppInstance.instanceId;
  }

  // Has win's title end with the copy's name, after the title the page gives it.
  static showInTitle(win: BrowserWindow) {
    const instance = AppInstance.NAME;
    if (!instance) return;
    win.on('page-title-updated', (event, title) => {
      event.preventDefault();
      win.setTitle(`${title} (${instance})`);
    });
  }

  // The name --instance gives this copy, or undefined for the app you work in.
  private static instanceName() {
    if (!AppFlags.INSTANCE.isGiven()) return undefined;
    const name = AppFlags.INSTANCE.value();
    // The name goes into a folder's name. On any other name, such as none, the app stops,
    // rather than start as the app you work in, on your sessions.
    if (!/^[a-z0-9-]+$/i.test(name)) throw new Error(`--instance takes a name of letters, digits and dashes, not "${name}".`);
    return name;
  }
}

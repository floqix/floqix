// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: where the app's own Claude Code plugin is, which every chat's claude starts
// with, so every session has the skills that come with the app (see plugin/CLAUDE.md in
// the app's folder), for ClaudeInput.main.ts.
import fs from 'node:fs';
import path from 'node:path';

export class AppPlugin {
  // The plugin's folder, in the app's folder or beside it (see folder).
  static readonly FOLDER = 'plugin';

  // Where the plugin is, given the app's folder (appPath, as Electron's app.getAppPath()
  // gives it). Run from source, it's in the app's folder. Packed into an installer, the
  // app runs from an archive, app.asar, which claude, another program, can't read into,
  // so the installers carry the plugin beside it, in the folder the archive is in (see
  // extraResources in electron-builder.ts).
  static folder(appPath: string) {
    const home = path.extname(appPath) === '.asar' ? path.dirname(appPath) : appPath;
    return path.join(home, AppPlugin.FOLDER);
  }

  // claude's arguments that start it with the plugin in folder, or none when it isn't
  // there, so that claude still starts.
  static args(folder: string) {
    return fs.existsSync(folder) ? ['--plugin-dir', folder] : [];
  }
}

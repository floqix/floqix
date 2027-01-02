import fs from 'node:fs';
import path from 'node:path';
import { AppCoverage } from '../appCoverage.ts';
import type { AppFolders } from '../../app-folders/appFolders.ts';
import type { AppOptions } from '../../interfaces/AppOptions.ts';

// The environment the app runs in: the tests' own, with its home and temporary folders in
// the folders it starts in (see AppFolders), claude out of its reach, and the mocks of
// what differs from one machine and one run to the next loaded into its main process (see
// main-process/mocks.ts), its clock among them.
export class AppEnvironment {
  private static readonly MOCKS = path.join(import.meta.dirname, '..', '..', 'main-process', 'mocks.ts');
  // The files that are claude, as the app finds it on PATH.
  private static readonly CLAUDE = ['claude', 'claude.exe', 'claude.cmd'];

  // The environment for an app started in folders, as options say (see AppOptions), with
  // its clock at now as it starts.
  static of(folders: AppFolders, options: AppOptions, now: number) {
    return {
      ...process.env,
      ...AppEnvironment.folders(folders),
      ...AppEnvironment.path(options.path),
      // Set, it would run Electron as plain Node, as some tools set it for their own children.
      ELECTRON_RUN_AS_NODE: undefined,
      // Set, it would move your personal skills, which the app looks for in ~/.claude
      // otherwise (see app/ui/src/lib/skill-folders/skillFolders.main.ts), out of the
      // home folder the app gets.
      CLAUDE_CONFIG_DIR: undefined,
      // Set, as in a session of Claude Code that works at an effort level of its own, it
      // would set the level that the app's sessions start at too.
      CLAUDE_CODE_EFFORT_LEVEL: undefined,
      NODE_OPTIONS: AppEnvironment.nodeOptions(),
      E2E_NOW: String(now),
      E2E_LATEST_RELEASE: options.release ? JSON.stringify(options.release) : undefined,
      E2E_RELEASES: options.releases ? JSON.stringify(options.releases) : undefined,
      E2E_HOST_SERVER: options.hostServer ? JSON.stringify(options.hostServer) : undefined,
      E2E_FRAMES_PER_SECOND: options.framesPerSecond ? String(options.framesPerSecond) : undefined,
    };
  }

  // The home folder, empty, as each system names it, HOME on macOS and Linux and
  // USERPROFILE on Windows, so the app finds no claude in ~/.local/bin, as on GitHub's
  // machines; and the temporary folder, as each system names it, where the app copies the
  // files attached to a message (see
  // app/ui/src/components/claude-input/lib/attachments/attachments.main.ts).
  private static folders(folders: AppFolders) {
    return { HOME: folders.home, USERPROFILE: folders.home, TMPDIR: folders.temp, TMP: folders.temp, TEMP: folders.temp };
  }

  // PATH, as a test gives it (given), or else without the folders that hold claude. The app
  // runs claude when it finds it (see app/ui/src/lib/claude-command/claudeCommand.main.ts),
  // to show the model claude works with in the text box, which differs from one machine to
  // the next.
  private static path(given?: string) {
    // On Windows the variable is usually spelled Path, and setting PATH too would make two.
    const name = Object.keys(process.env).find((each) => each.toUpperCase() === 'PATH') ?? 'PATH';
    if (given !== undefined) return { [name]: given };
    const folders = (process.env[name] ?? '').split(path.delimiter);
    return { [name]: folders.filter((folder) => !AppEnvironment.CLAUDE.some((file) => fs.existsSync(path.join(folder, file)))).join(path.delimiter) };
  }

  // NODE_OPTIONS, with the files the app's main process loads before main.ts: the mocks,
  // and what the coverage needs, when the tests collect it.
  private static nodeOptions() {
    // NODE_OPTIONS takes a path with spaces in double quotes, with each backslash doubled,
    // as JSON.stringify writes it.
    const required = [AppEnvironment.MOCKS, ...AppCoverage.requires()].map((file) => `--require ${JSON.stringify(file)}`);
    return [process.env.NODE_OPTIONS ?? '', ...required].join(' ').trim();
  }
}

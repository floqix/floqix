import fs from 'node:fs';
import path from 'node:path';
import type { AppFolders } from './app-folders/appFolders.ts';
import type { TurnLine } from './interfaces/TurnLine.ts';

// A claude installed in the home folder the app sees, where Claude Code's installer puts it,
// for a test of what --mock-claude leaves out: the host server on the local machine, which runs
// claude as a program of its own (see LocalHostServer in app/ui/src/lib/host-connections/).
// It's a mock, which answers with the test's turns (see claudeProgram.ts).
export class InstalledClaude {
  // Windows starts only an .exe as claude, which a script can't be.
  static readonly CAN_INSTALL = process.platform !== 'win32';

  private static readonly PROGRAM = path.join(import.meta.dirname, 'claudeProgram.ts');

  // Installs a claude in folders that answers with turns, one for each message.
  static install(folders: AppFolders, turns: TurnLine[][]) {
    const script = folders.write(['claude-turns.json'], JSON.stringify({ turns }));
    const command = [process.execPath, InstalledClaude.PROGRAM, script].map((each) => `'${each}'`).join(' ');
    const file = folders.write(['home', '.local', 'bin', 'claude'], `#!/bin/sh\nexec ${command} "$@"\n`);
    fs.chmodSync(file, 0o755);
  }
}

// Runs in the main process (see the top of main.ts): whether the folder a chat's session
// works in on the local machine is there. It needs nothing of Electron's, so the tests
// beside it can load it.
import fs from 'node:fs';
import path from 'node:path';

export class SessionFolder {
  // Whether a session's folder (cwd) is one claude can start in: an absolute path to a
  // folder that's there now. Resolves with an error message when it isn't.
  static async problemWith(cwd: string) {
    if (typeof cwd !== 'string' || !path.isAbsolute(cwd)) return "The app couldn't tell which folder the session is in.";
    try {
      if ((await fs.promises.stat(cwd)).isDirectory()) return undefined;
    } catch {
      // Gone, or out of reach: said below.
    }
    return `The project's folder isn't there any more: ${cwd}`;
  }
}

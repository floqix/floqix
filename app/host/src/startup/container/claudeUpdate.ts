// Claude Code's own update, `claude update`, which the host server runs as it starts in the
// container (see HOST_SERVER_UPDATE_CLAUDE in packaging/container/Dockerfile, beside src/).
// claude looks for a newer version by itself only while it runs in a terminal, which it doesn't
// for the app, and recreating the container keeps the one that's installed, as it's in the home
// folder's volume. The newer version comes from the release channel that Claude Code's settings
// name, which is stable in the container.
import { execFile } from 'node:child_process';

export class ClaudeUpdate {
  // Updates the Claude Code that's installed, if any is yet, while the server gets on with
  // its work, and logs what claude says of it. A claude that's running already goes on with
  // the version it started with.
  static start(log: (message: string) => void) {
    execFile('claude', ['update'], (error, stdout, stderr) => {
      // There's no claude yet: the app installs the newest one (see RealClaudeInstaller).
      if (error?.code === 'ENOENT') return;
      log(`claude update: ${`${stdout}${stderr}`.trim()}`);
    });
  }
}

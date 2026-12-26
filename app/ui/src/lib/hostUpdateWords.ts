// Where to update the host server of a container or an SSH host, in words, for what the app
// says when it's too old for something, such as forking a session there, or showing a page
// that Claude made there.
import type { Host } from './bridge.ts';
import { HostLine } from './hostLine.ts';

export class HostUpdateWords {
  // The lowest port the app's own SSH server listens on, on an SSH host.
  private static readonly LOWEST_PORT = 1024;

  // That host's host server is too old for action, such as 'fork a session', and where to
  // update it.
  static tooOld(host: Host, action: string) {
    const what = host.linux ? `The host server on ${host.name}` : `The container ${host.name}`;
    return `${what} is too old to ${action}. ${HostUpdateWords.steps(host)}`;
  }

  // What to do, as a sentence: the host's Update on the Hosts page does the rest, or says what
  // to run there. An SSH host from before the app had an SSH server of its own there moves to
  // that server's usual port, which takes adding it again, at the same address (see HostList).
  // That ends each claude there, so Claude has to be done first.
  static steps({ linux }: Host) {
    if (!linux || linux.port >= HostUpdateWords.LOWEST_PORT) return 'Update it on the Hosts page.';
    return `To update it, wait until Claude is done there, then add the host again from New project, at the same address, on port ${HostLine.DEFAULT_PORT}.`;
  }
}

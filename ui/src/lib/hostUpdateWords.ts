// How to update the host server of a container or an SSH host, in words, for what the app
// says when it's too old for something, such as forking a session there, or showing a page
// that Claude made there.
import type { Host } from './bridge.ts';
import { HostLine } from './hostLine.ts';

export class HostUpdateWords {
  // The lowest port the app's own SSH server listens on, on an SSH host.
  private static readonly LOWEST_PORT = 1024;

  // That host's host server is too old for action, such as 'fork a session', and how to
  // update it. It's as old as the last run of the app's command there, which downloads the
  // latest: a container's image, or an SSH host's host server.
  static tooOld(host: Host, action: string) {
    const what = host.linux ? `The host server on ${host.name}` : `The container ${host.name}`;
    return `${what} is too old to ${action}. ${HostUpdateWords.steps(host)}`;
  }

  // What to do, as a sentence. The app's command, which adding the host again shows, updates
  // an SSH host's host server and starts it again, which ends each claude there, so Claude
  // has to be done first. It takes the port the host was added on as well as its address, as
  // the same address on another port is another host to the app (see HostList), but for one
  // from before the app had an SSH server of its own there, which moves to the usual port.
  static steps({ linux }: Host) {
    if (!linux) return 'To update it, recreate the container from the latest image.';
    const port = linux.port < HostUpdateWords.LOWEST_PORT ? HostLine.DEFAULT_PORT : linux.port;
    return `To update it, wait until Claude is done there, then add the host again from New project, at the same address, on port ${port}.`;
  }
}

// How to update the host server of a container or an SSH host, in words, for what the app
// says when it's too old for something, such as forking a session there, or showing a page
// that Claude made there.
import type { Host } from './bridge.ts';

export class HostUpdateWords {
  // That host's host server is too old for action, such as 'fork a session', and how to
  // update it. A container's is as old as the image the container was created from, and an
  // SSH host's as old as the app that set the host up last, unless Claude was at work there
  // then.
  static tooOld(host: Host, action: string) {
    const what = host.linux ? `The host server on ${host.name}` : `The container ${host.name}`;
    return `${what} is too old to ${action}. ${HostUpdateWords.steps(host)}`;
  }

  // What to do, as a sentence. A container has its image's host server. An SSH host has
  // that of the app which set it up last, so this app installs its own as Add a host sets
  // the host up again. That takes the port the host was added on as well as its address, as
  // the same address on another port is another host to the app (see Sessions.addHost), and
  // Add a host starts from port 22. The old server goes on while a claude runs on it (see
  // "On a Linux host" in host/CLAUDE.md). As Floqix quits, it ends those there that have
  // nothing to do, but not one at work (see HostConnections), so Claude has to be done
  // there before Floqix restarts.
  static steps({ linux }: Host) {
    return linux
      ? `To update it, wait until Claude is done there, restart Floqix, then add the host again from New project, at the same address, on port ${linux.port}.`
      : 'To update it, recreate the container from the latest image.';
  }
}

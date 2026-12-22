// The systems a new host may run, as the Add a host popup names them.
export type HostSystem = 'linux' | 'macos' | 'windows';

// What setting up a new host on one system takes (see HostSetup).
type SystemGuide = {
  // The system's name, on its tile, and a word on what it needs, under the name.
  name: string;
  needs: string;
  // What the computer is called on that system, such as the Mac, where the snippet is
  // pasted, such as a terminal, and the name of the shell it's written for, which heads
  // it.
  machine: string;
  pasteInto: string;
  shell: string;
  // Whether Docker Desktop must be running first, as Docker on a Mac or a PC is.
  needsDockerDesktop: boolean;
  // What the snippet does, and what to do first, in a sentence or two.
  does: string;
};

// How the Add a host popup (AddHostDialog) sets up a new host: the systems a host may
// run, and for each the snippet to paste on it (snippet). As the user asked, the snippet
// is short and the same on each system, with the work in the container's image: it runs
// host-server setup from the image GitHub publishes (see host/src/setup/setup.ts, at the
// repository's root), which starts the app's container there, or makes it again from the
// newest image, with its volumes, with its SSH server on the port you gave the popup,
// and lets the app's own key in to that server, to run the app's connect command alone.
// With the key goes a one-time pairing code (newCode), which the snippet pipes setup,
// so it never shows in the host's list of what's running, and which the host proves the
// first time the app connects, before the app trusts its key (see HostPairing). setup
// runs in a container of its own, as root, with Docker's socket, which is all it needs of
// the host, so nothing on the host's own system changes but its containers, and no step
// needs an administrator but Docker's own install. On Linux, the snippet installs Docker
// first if it isn't there. Each line is short enough for the popup to show whole but the
// key's, and the snippet goes on the clipboard on one line (oneLine).
export class HostSetup {
  // The container's image, as GitHub publishes it (see "Versions" in host/CLAUDE.md):
  // the newest, from the last merge that changed the host or the last version, which
  // --pull always fetches each time the snippet runs.
  static readonly IMAGE = 'ghcr.io/floqix/floqix';

  // The port the container's SSH server is published on unless the popup is given
  // another, which a cloud's firewall must let in (see host/src/ssh.ts).
  static readonly PORT = 2222;

  // The systems, in the order their tiles show.
  static readonly SYSTEMS: readonly HostSystem[] = ['linux', 'macos', 'windows'];

  // What each snippet does, after Docker's install on Linux.
  private static readonly DOES = 'starts the container, with its SSH server on the port above, and lets this app in.';

  // The guides. A host in a cloud, most likely on Linux, takes the port only once its
  // firewall lets it in, such as an AWS security group, and a PC on the app's network
  // only once Windows lets Docker Desktop take connections, which it asks about once.
  static readonly GUIDES: Record<HostSystem, SystemGuide> = {
    linux: {
      name: 'Linux',
      needs: 'Installs Docker for you',
      machine: 'computer',
      pasteInto: 'a terminal',
      shell: 'Terminal',
      needsDockerDesktop: false,
      does: `It installs Docker if it isn't there, then ${HostSetup.DOES} On AWS or another cloud, let the port in first, as in its security group.`,
    },
    macos: {
      name: 'macOS',
      needs: 'With Docker Desktop',
      machine: 'Mac',
      pasteInto: 'Terminal',
      shell: 'Terminal',
      needsDockerDesktop: true,
      does: `It ${HostSetup.DOES}`,
    },
    windows: {
      name: 'Windows',
      needs: 'With Docker Desktop',
      machine: 'PC',
      pasteInto: 'PowerShell',
      shell: 'PowerShell',
      needsDockerDesktop: true,
      does: `It ${HostSetup.DOES} If Windows asks whether Docker Desktop may take connections, allow it.`,
    },
  };

  // A new pairing code for a snippet: 16 random bytes, in hex, as the host takes it (see
  // host/src/pairing.ts).
  static newCode() {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('');
  }

  // The snippet that sets up a host on system, with the container's SSH server on port,
  // and lets in the app's public key (appKey, as AppKey gives it: "ssh-ed25519 AAAA…
  // floqix-app"), which has a line of its own, the one too long for the popup to show
  // whole, with the pairing code (code), which it pipes setup: echo's in bash and zsh, and
  // a string's in PowerShell, which docker run -i hands setup. The pipe goes on to docker
  // run's line in each shell, and docker run goes on with its arguments, an argument or
  // two a line, each line but the last ending in the shell's mark that the command goes
  // on: \, or PowerShell's backtick. The port goes in only when it isn't 2222. On Linux,
  // Docker needs sudo, as a login isn't in the docker group, which would make it root.
  static snippet(system: HostSystem, appKey: string, code: string, port: number) {
    const lineContinuation = system === 'windows' ? '`' : '\\';
    const install = system === 'linux' ? ['command -v docker >/dev/null ||', '  curl -fsSL https://get.docker.com | sudo sh'] : [];
    const publish = port === HostSetup.PORT ? [] : [`  -e FLOQIX_PORT=${port} ${lineContinuation}`];
    return [
      ...install,
      `${system === 'windows' ? `'${code}'` : `echo ${code}`} |`,
      `  ${system === 'linux' ? 'sudo ' : ''}docker run -i --rm --pull always -u root ${lineContinuation}`,
      `  -v /var/run/docker.sock:/var/run/docker.sock ${lineContinuation}`,
      ...publish,
      `  ${HostSetup.IMAGE} setup ${lineContinuation}`,
      `  "${appKey}"`,
    ].join('\n');
  }

  // Text from a snippet, the whole of one or what's selected in it, on one line, as it
  // goes on the clipboard, since many terminals stop to ask before they paste a line
  // break, some even one at the end (see the popup's CLAUDE.md). A line that starts with
  // spaces goes on from the one before, so it joins that one after a space, in place of
  // the shell's mark that the command goes on where that one ends in it. A line at the
  // edge is a command of its own, so it follows the one before after a semicolon, which
  // runs it next in each of these shells, as a new line does. The spaces at each line's
  // ends go, as do lines with nothing on them.
  static oneLine(text: string): string {
    let joined = '';
    for (const line of text.split(/\r?\n/)) {
      const words = line.trim();
      if (!words) continue;
      if (!joined) joined = words;
      else if (/^\s/.test(line)) joined = `${joined.replace(/ [\\`]$/, '')} ${words}`;
      else joined = `${joined}; ${words}`;
    }
    return joined;
  }
}

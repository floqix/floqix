import { ContainerImage } from '../../../../../../../../../../../lib/containerImage.ts';

// The systems the command is written for: Linux, where it installs Docker first if it
// isn't there, and macOS and Windows, which take one command between them, with Docker
// Desktop running (desktop).
export type CommandSystem = 'linux' | 'desktop';

// The command that starts the app's container on a remote host, which Add a container gives
// you to run there. As the user asked, it's short and the same on each system, with the
// work in the container's image: it runs host-server setup from the image GitHub publishes
// (see host/src/setup/setup.ts, at the repository's root), which starts the container
// there, or recreates it from the latest image, with its volumes, with its SSH server on
// the port given, and authorizes the app's own key on that server, to run the app's connect
// command alone. setup runs in a container of its own, as root, with Docker's socket, which
// is all it needs of the host, so nothing on the host's own system changes but its
// containers, and no step needs an administrator but Docker's own install on Linux.
//
// With the key goes a one-time pairing code (newCode), which echo pipes setup, so it never
// shows in the host's list of processes, and which the container proves the first time the
// app connects, before the app trusts its key (see PairingAttempt). bash, zsh, PowerShell
// and cmd all take the command as it is. It's one line, with no line break even at its end,
// as many terminals stop to ask before they paste one (see AddHostStep's CLAUDE.md).
export class ContainerCommand {
  // The port the container's SSH server is published on unless you give another, which a
  // firewall must allow inbound connections on (see host/src/ssh.ts).
  static readonly PORT = 2222;

  // The systems, in the order they're offered, as they're called there.
  static readonly SYSTEMS: readonly { value: CommandSystem; label: string }[] = [
    { value: 'linux', label: 'Linux' },
    { value: 'desktop', label: 'macOS or Windows' },
  ];

  // A new pairing code: 16 random bytes, in hex, as the container takes it (see
  // host/src/pairing.ts).
  static newCode() {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('');
  }

  // The command for system, which authorizes the app's public key (appKey, as AppKey gives
  // it: "ssh-ed25519 AAAA… floqix-app") with the pairing code (code), and has the
  // container's SSH server on port, which goes in only when it isn't 2222. --pull always
  // downloads the latest image each time it runs. On Linux, Docker needs sudo, as a user
  // isn't in the docker group, which would make it root.
  static of(system: CommandSystem, appKey: string, code: string, port: number) {
    const publish = port === ContainerCommand.PORT ? '' : `-e FLOQIX_PORT=${port} `;
    const setUp = `docker run -i --rm --pull always -u root -v /var/run/docker.sock:/var/run/docker.sock ${publish}${ContainerImage.NAME} setup "${appKey}"`;
    if (system === 'desktop') return `echo ${code} | ${setUp}`;
    return `command -v docker >/dev/null || curl -fsSL https://get.docker.com | sudo sh; echo ${code} | sudo ${setUp}`;
  }
}

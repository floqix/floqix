import type { CommandSystem } from '../../command-system/commandSystem.ts';
import { ContainerImage } from '../../containerImage.ts';
import { HostLine } from '../../hostLine.ts';

// The command that starts the app's container on a remote host, which Add a container gives
// you to run there. As the user asked, it's short and the same on each system, with the
// work in the container's image: it runs host-server setup from the image GitHub publishes
// (see app/host/src/host/container/, at the repository's root),
// which starts the container there, or recreates it from the latest image, with its volumes,
// with its SSH server on the port given, and the folder given mounted (see MountedFolder, in
// the same folder), and authorizes the app's own key on that server, to run the app's connect
// command alone. setup runs in a container of its own, as root, with
// Docker's socket, which is all it needs of the host, so nothing on the host's own system
// changes but its containers, and no step needs an administrator but Docker's own install on
// Linux.
//
// With the key goes a one-time pairing code (PairingCode), which echo pipes setup, so it never
// shows in the host's list of processes, and which the container proves the first time the
// app connects, before the app trusts its key (see PairingAttempt). bash, zsh, PowerShell
// and cmd all take the command as it is. It's one line, with no line break even at its end,
// as many terminals stop to ask before they paste one (see HostSetupSteps' CLAUDE.md).
export class ContainerCommand {
  // What one of bash, zsh and PowerShell reads as more than itself between double quotes, which
  // are the only ones that cmd takes.
  private static readonly SPECIAL = /["$`!]/;

  // The command for system (see CommandSystem), which authorizes the app's public key (appKey,
  // as AppKey gives it: "ssh-ed25519 AAAA… floqix-app") with the pairing code (code), and has
  // the container's SSH server on port, which goes in only when it isn't 2222. --pull always
  // downloads the latest image each time it runs. mount is the path of the host's folder to
  // mount in the container, or '' to have none mounted; without one, a container that's there
  // already keeps what it has.
  static of(system: CommandSystem, appKey: string, code: string, port: number, mount?: string) {
    const publish = port === HostLine.DEFAULT_PORT ? '' : `-e FLOQIX_PORT=${port} `;
    const mounting = mount === undefined ? '' : ` --mount "${mount}"`;
    const setUp = `docker run -i --rm --pull always -u root -v /var/run/docker.sock:/var/run/docker.sock ${publish}${ContainerImage.NAME} setup "${appKey}"${mounting}`;
    return system.command(setUp, code);
  }

  // Whether the folder at path can go in the command, which every shell has to read alike.
  static canMount(path: string) {
    return !ContainerCommand.SPECIAL.test(path);
  }
}

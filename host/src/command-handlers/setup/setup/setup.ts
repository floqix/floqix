// host-server setup, which the app's command runs on a host (see CLAUDE.md, beside src/):
// it starts the app's container there, or recreates it from a newer image, and authorizes
// the app's key on the container's SSH server (see sshKeys.ts), with the one-time pairing code
// the command pipes it, which the app proves the host with the first time it connects
// (see pairing.ts). It runs in a container of its own, from the image the command pulls,
// as root, with Docker's socket, which it runs Docker through as the docker command does:
//
//   echo <code> | docker run -i --rm --pull always -u root
//     -v /var/run/docker.sock:/var/run/docker.sock ghcr.io/floqix/floqix
//     setup "ssh-ed25519 AAAA… floqix-app"
//
// So every system takes the same command, needing only Docker, and nothing on the host's
// own system changes but its containers. The code comes in on stdin rather than as an
// argument, which anyone on a Linux host could read as the command runs. FLOQIX_CONTAINER
// and FLOQIX_PORT name the container and its port on the host in place of floqix and
// 2222, as the app's command sets the port the app was given, and scripts/check.ts both,
// with 0 for any free port.
//
// The commands of apps from before pairing pipe it no code. For them, setup prints the line
// they take back, with the host's addresses, as before: FLOQIX_NAME, its hostname, which a
// container can't see, and its public IP address.
import fs from 'node:fs';
import os from 'node:os';
import { AppContainer } from './appContainer.ts';
import { Docker } from './docker/docker.ts';
import { HostLine } from './hostLine.ts';
import { SetupInput } from './setupInput.ts';
import { SetupProblem } from '../../../setupProblem.ts';
import { SshKeys } from '../../../sshKeys.ts';

export class Setup {
  // This container's ID, in the paths of the files Docker mounts in each, such as
  // /etc/hostname (mountinfo, /proc/self/mountinfo's text), or its hostname, which is the
  // start of the ID unless the container was given another.
  static ownId(mountinfo: string, hostname: string) {
    return /containers\/([0-9a-f]{64})\//.exec(mountinfo)?.[1] ?? hostname;
  }

  // Authorizes key on the server in the container (id), with host-server authorize, run
  // there as docker exec would, with the pairing code (code), if there is one, in its
  // environment, where no one else on the host can see it, and gives the server's host
  // key, once it accepts connections.
  private static async authorizeIn(id: string, key: string, code: string | null) {
    const authorized = await Docker.exec(id, ['host-server', 'authorize', key], code ? [`FLOQIX_PAIRING=${code}`] : []);
    const hostKey = authorized.stdout.trim();
    if (authorized.exitCode !== 0 || !/^ssh-ed25519 [A-Za-z0-9+/]+={0,3}$/.test(hostKey)) {
      throw new SetupProblem(`The container couldn't authorize the app's key: ${authorized.why}`);
    }
    return hostKey;
  }

  // What Docker says of this container, the one setup runs in, or null when it knows of
  // none by its ID, as when setup isn't run with docker run.
  private static async ownContainer() {
    let mountinfo = '';
    try {
      mountinfo = fs.readFileSync('/proc/self/mountinfo', 'utf8');
    } catch {
      // Not on Linux, so the hostname is all there is.
    }
    return Docker.containerNamed(Setup.ownId(mountinfo, os.hostname()));
  }

  // Says that the app's container, named name, is ready, with its server published on
  // port, for the app, which connects by itself once it reaches it, and what the port takes
  // for the app to reach it in a cloud. It names the port alone, not SSH, as the user asked:
  // SSH's usual port is 22, and this isn't the host's own SSH server.
  private static printReady(name: string, port: number) {
    console.log('');
    console.log(`The ${name} container is ready. The app connects to the Floqix server in it on port ${port} by itself, at the address you gave it.`);
    console.log('');
    console.log(`On AWS or another cloud, allow inbound TCP connections on port ${port}, such as in its security group.`);
  }

  // Sets this host up for the app whose public key text is, with the pairing code the
  // command piped it (piped), if any (see the top of this file).
  static async run(text: string, env: NodeJS.ProcessEnv = process.env, piped = '') {
    const key = SshKeys.appKey(text);
    if (!key) throw new SetupProblem('Give the app\'s key, as its command does: host-server setup "ssh-ed25519 AAAA… floqix-app".');
    const code = SetupInput.codeOf(piped);
    const name = SetupInput.containerNameOf(env.FLOQIX_CONTAINER);
    const port = SetupInput.portOf(env.FLOQIX_PORT);
    const self = await Setup.ownContainer();
    if (!self) throw new SetupProblem('Run this with docker run, as the app\'s command does, so it can find its own image.');
    const id = await AppContainer.start(name, self, port);
    const hostKey = await Setup.authorizeIn(id, key, code);
    // One kept as it was may have started while its port was in use.
    const published = AppContainer.publishedOn(await Docker.inspect(id));
    if (!published) throw AppContainer.portInUse(port);
    if (code) {
      Setup.printReady(name, published);
      return;
    }
    await HostLine.print(name, env.FLOQIX_NAME, published, hostKey);
  }
}

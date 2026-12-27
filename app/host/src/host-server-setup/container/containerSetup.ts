// Gets the host server running in the app's container on a host. It runs in a container of
// its own, from the image the app's command pulls, as root, with Docker's socket, which it
// runs Docker through as the docker command does:
//
//   echo <code> | docker run -i --rm --pull always -u root
//     -v /var/run/docker.sock:/var/run/docker.sock ghcr.io/floqix/floqix
//     setup "ssh-ed25519 AAAA… floqix-app"
//
// So every system takes the same command, needing only Docker, and nothing on the host's own
// system changes but its containers. FLOQIX_CONTAINER and FLOQIX_PORT name the container and
// its port on the host in place of floqix and 2222, as the app's command sets the port the
// app was given, and scripts/container/check.ts both, with 0 for any free port.
import fs from 'node:fs';
import os from 'node:os';
import { SetupProblem } from '../../setupProblem.ts';
import { HostServerSetup } from '../hostServerSetup.ts';
import { AppContainer } from './appContainer.ts';
import { Docker } from './docker/docker.ts';

export class ContainerSetup extends HostServerSetup {
  readonly name: string;

  // The container's own name, and its ID and the port asked for, once it has started.
  private readonly container: string;
  private id = '';
  private asked = 0;

  // For the container that FLOQIX_CONTAINER (text) names (see AppContainer.nameOf).
  constructor(text: string | undefined) {
    super();
    this.container = AppContainer.nameOf(text);
    this.name = `The ${this.container} container`;
  }

  async start(port: number) {
    const self = await ContainerSetup.ownContainer();
    if (!self) throw new SetupProblem("Run this with docker run, as the app's command does, so it can find its own image.");
    this.asked = port;
    this.id = await AppContainer.start(this.container, self, port);
  }

  authorize(key: string, code: string | null) {
    return Docker.exec(this.id, ['host-server', 'authorize', key], code ? [`FLOQIX_PAIRING=${code}`] : []);
  }

  // The port it's published on. A container kept as it was may have started while its port
  // was in use, and then has none.
  async port() {
    const published = AppContainer.publishedOn(await Docker.inspect(this.id));
    if (!published) throw HostServerSetup.portInUse(this.asked);
    return published;
  }

  // This container's ID, in the paths of the files Docker mounts in each, such as
  // /etc/hostname (mountinfo, /proc/self/mountinfo's text), or its hostname, which is the
  // start of the ID unless the container was given another.
  static ownId(mountinfo: string, hostname: string) {
    return /containers\/([0-9a-f]{64})\//.exec(mountinfo)?.[1] ?? hostname;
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
    return Docker.containerNamed(ContainerSetup.ownId(mountinfo, os.hostname()));
  }
}

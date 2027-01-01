// The app's container on a host, floqix unless it's given another name, in which Docker runs the
// host server. host-server setup sets it up (see Host) from a container of its own (see
// SetupContainer), through Docker: it starts it, or recreates it from a newer image, unless the
// one there before can stay as it is, and authorizes the app's key in it.
import { ServerSettings } from '../../server-settings/serverSettings.ts';
import { Host } from '../host.ts';
import type { SetupOptions } from '../interfaces/SetupOptions.ts';
import { SetupProblem } from '../setupProblem.ts';
import { Docker } from './docker/docker.ts';
import type { Container } from './interfaces/Container.ts';
import { SetupContainer } from './setupContainer.ts';

export class AppContainer extends Host {
  // The container's volumes, after its name, and where each goes in it, as the docker run
  // in CLAUDE.md has them: the claude user's home folder, so nothing kept there is lost
  // when the container is recreated, with Claude Code's own folder in it, in a volume of
  // its own, as containers from before had only that one; the projects' folder; and the
  // host server's records. Docker mounts the home folder before the folder in it.
  private static readonly VOLUMES = [
    ['home', '/home/claude'],
    ['claude', '/home/claude/.claude'],
    ['workspace', '/workspace'],
    ['server', '/var/lib/host-server'],
  ] as const;

  // The port inside the container, as Docker names it.
  private static readonly PORT_KEY = `${ServerSettings.SSH_PORT}/tcp`;

  readonly name: string;

  // What Docker calls it, and its ID, once startServer has started it.
  private readonly containerName: string;
  private id = '';

  // The container that FLOQIX_CONTAINER (text) names (see nameOf).
  constructor(text?: string) {
    super();
    this.containerName = AppContainer.nameOf(text);
    this.name = `The ${this.containerName} container`;
  }

  // The container's name, from FLOQIX_CONTAINER (text): floqix unless it's given, and one
  // that Docker would take, which its volumes' names start with.
  static nameOf(text?: string) {
    if (text === undefined || text === '') return 'floqix';
    if (!/^[a-zA-Z0-9][a-zA-Z0-9_.-]+$/.test(text)) throw new SetupProblem(`FLOQIX_CONTAINER is ${text}, which isn't a container's name.`);
    return text;
  }

  // Starts the container with the server on port: the one there already, if it can stay as it
  // is (see reusable), or else a new one, from the image setup runs from, in its place (see
  // replace).
  protected async startServer(port: number) {
    const setup = await SetupContainer.inspect();
    if (!setup) throw new SetupProblem("Run this with docker run, as the app's command does, so it can find its own image.");
    const existing = await Docker.containerNamed(this.containerName);
    if (existing && AppContainer.reusable(existing, setup.Image, port)) {
      if (!existing.State.Running) await Docker.start(existing.Id);
      this.id = existing.Id;
    } else {
      this.id = await this.replace(setup.Config.Image, port, existing);
    }
  }

  protected authorize({ key, code }: SetupOptions) {
    return Docker.exec(this.id, ['host-server', 'authorize', key], code ? [`FLOQIX_PAIRING=${code}`] : []);
  }

  // The port it's published on. A container kept as it was may have started while its port
  // was in use, and then has none.
  protected async sshPort(port: number) {
    const published = AppContainer.publishedOn(await Docker.inspect(this.id));
    if (!published) throw SetupProblem.portInUse(port);
    return published;
  }

  // Starts a new container from image, with the server on port, in place of existing, the one
  // there before, if there was one, which stops first, so a newer image takes over its volumes
  // and its port. The new container is created under a name of Docker's choosing, and takes
  // this one's once it has started with the port published; when it can't, it's removed, and
  // existing starts again, as it was. Gives the new container's ID.
  private async replace(image: string, port: number, existing?: Container) {
    const old = existing && { container: existing, imageEnv: await Docker.imageEnv(existing.Image) };
    if (existing) {
      console.log(`Recreating the ${this.containerName} container from ${image}, with the volumes it had…`);
      await Docker.stop(existing.Id);
    } else {
      console.log(`Starting the ${this.containerName} container, from ${image}…`);
    }
    const created = await Docker.create(AppContainer.settings(this.containerName, image, port, old));
    const why = await Docker.tryStart(created);
    if (why !== undefined || !AppContainer.publishedOn(await Docker.inspect(created))) {
      await Docker.tryRemove(created);
      if (existing?.State.Running) await Docker.tryStart(existing.Id);
      throw this.notStarted(port, why ?? 'port is already allocated');
    }
    if (existing) await Docker.remove(existing.Id);
    await Docker.rename(created, this.containerName);
    return created;
  }

  // What Docker creates the app's container with: from image, its volumes named after
  // name, restarting unless stopped, with the server published on port. When it's
  // recreated from old, the container that was there before, it keeps old's volumes and
  // the environment variables it was given with -e, such as a token for Claude, which are
  // those that aren't old's image's own (imageEnv).
  static settings(name: string, image: string, port: number, old?: { container: Container; imageEnv: string[] }) {
    const binds = [...(old?.container.HostConfig.Binds ?? [])];
    const mounts = [...(old?.container.HostConfig.Mounts ?? [])];
    const taken = new Set([...binds.map(AppContainer.targetOf), ...mounts.map((mount) => mount.Target)]);
    for (const [suffix, at] of AppContainer.VOLUMES) if (!taken.has(at)) binds.push(`${name}-${suffix}:${at}`);
    const env = (old?.container.Config.Env ?? []).filter((each) => !old?.imageEnv.includes(each) && !each.startsWith('FLOQIX_'));
    return {
      Image: image,
      Env: env,
      ExposedPorts: { [AppContainer.PORT_KEY]: {} },
      HostConfig: {
        Binds: binds,
        Mounts: mounts,
        RestartPolicy: { Name: 'unless-stopped' },
        PortBindings: { [AppContainer.PORT_KEY]: [{ HostPort: port === 0 ? '' : String(port) }] },
        // The server's log has a line for each login attempt, which bots make many of on a
        // host the internet can reach, so it's kept to 30 MB.
        LogConfig: { Type: 'json-file', Config: { 'max-size': '10m', 'max-file': '3' } },
      },
    };
  }

  // The target of a volume or a bind mount, where it goes in the container, from its
  // bind: the first part after the first that starts with a slash, as
  // "floqix-claude:/home/claude/.claude:ro", "/srv/x:/workspace" and "C:\x:/workspace"
  // each have.
  private static targetOf(bind: string) {
    return bind.split(':').find((part, index) => index > 0 && part.startsWith('/'));
  }

  // Whether container, the app's from before, can stay as it is: from this image (imageId),
  // with the server published on port, or on any when port is 0.
  static reusable(container: Container, imageId: string, port: number) {
    const bound = container.HostConfig.PortBindings?.[AppContainer.PORT_KEY] ?? [];
    return container.Image === imageId && bound.some((each) => port === 0 || each.HostPort === String(port));
  }

  // The port on the host that container's server is published on, or undefined when it has none,
  // as when it isn't running, or when Docker started it without the port, which it does
  // when the port is one it gave another container of its own choosing, rather than fail.
  private static publishedOn(container: Container) {
    return Number(container.NetworkSettings.Ports?.[AppContainer.PORT_KEY]?.[0]?.HostPort) || undefined;
  }

  // What to do when Docker couldn't start the container with its server on port, for the reason
  // it gave (why): the port is in use, or else what Docker said.
  private notStarted(port: number, why: string) {
    if (/already allocated|already in use|not available|only one usage/i.test(why)) return SetupProblem.portInUse(port);
    return new SetupProblem(`Docker couldn't start the ${this.containerName} container: ${why}`);
  }
}

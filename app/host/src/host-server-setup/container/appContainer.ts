// The app's container on a host, as host-server setup starts it, or recreates it from a newer
// image, through Docker: what Docker creates it with, and whether the one there before can
// stay as it is.
import type { Container } from './Container.ts';
import { Docker } from './docker/docker.ts';
import { SetupProblem } from '../../setupProblem.ts';
import { ServerSettings } from '../../server-settings/serverSettings.ts';

export class AppContainer {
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

  // The container's name, from FLOQIX_CONTAINER (text): floqix unless it's given, and one
  // that Docker would take, which its volumes' names start with.
  static nameOf(text: string | undefined) {
    if (text === undefined || text === '') return 'floqix';
    if (!/^[a-zA-Z0-9][a-zA-Z0-9_.-]+$/.test(text)) throw new SetupProblem(`FLOQIX_CONTAINER is ${text}, which isn't a container's name.`);
    return text;
  }

  // Starts the container, named name, with the server on port: the one there already, if it
  // can stay as it is (see reusable), or else a new one from setup's own image, self's, in
  // its place (see replace). Gives the container's ID.
  static async start(name: string, self: Container, port: number) {
    const existing = await Docker.containerNamed(name);
    if (existing && AppContainer.reusable(existing, self.Image, port)) {
      if (!existing.State.Running) await Docker.start(existing.Id);
      return existing.Id;
    }
    return AppContainer.replace(name, self.Config.Image, port, existing);
  }

  // Starts the app's container, named name, from image, with the server on port, in place
  // of existing, the one there before, if there was one, which stops first, so a newer
  // image takes over its volumes and its port. The new container is created under a name
  // of Docker's choosing, and takes name once it has started with the port published;
  // when it can't, it's removed, and existing starts again, as it was. Gives the new
  // container's ID.
  private static async replace(name: string, image: string, port: number, existing: Container | null) {
    let old: { container: Container; imageEnv: string[] } | undefined;
    if (existing) {
      old = { container: existing, imageEnv: await Docker.imageEnv(existing.Image) };
      console.log(`Recreating the ${name} container from ${image}, with the volumes it had…`);
      await Docker.stop(existing.Id);
    } else {
      console.log(`Starting the ${name} container, from ${image}…`);
    }
    const created = await Docker.create(AppContainer.settings(name, image, port, old));
    const why = await Docker.tryStart(created);
    if (why !== null || !AppContainer.publishedOn(await Docker.inspect(created))) {
      await Docker.tryRemove(created);
      if (existing?.State.Running) await Docker.tryStart(existing.Id);
      throw AppContainer.notStarted(name, port, why ?? 'port is already allocated');
    }
    if (existing) await Docker.remove(existing.Id);
    await Docker.rename(created, name);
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

  // The port on the host that container's server is published on, or null when it has none,
  // as when it isn't running, or when Docker started it without the port, which it does
  // when the port is one it gave another container of its own choosing, rather than fail.
  static publishedOn(container: Container) {
    return Number(container.NetworkSettings.Ports?.[AppContainer.PORT_KEY]?.[0]?.HostPort) || null;
  }

  // What to do when port is already in use on this host.
  static portInUse(port: number) {
    return new SetupProblem(`Port ${port} is already in use on this host. Run this again with -e FLOQIX_PORT=2223, or another port that's free, before the image's name.`);
  }

  // What to do when Docker couldn't start the app's container, named name, with its server
  // on port, for the reason it gave (why): the port is in use, or else what Docker said.
  private static notStarted(name: string, port: number, why: string) {
    if (/already allocated|already in use|not available|only one usage/i.test(why)) return AppContainer.portInUse(port);
    return new SetupProblem(`Docker couldn't start the ${name} container: ${why}`);
  }
}

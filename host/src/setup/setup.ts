// host-server setup, which the app's command runs on a host (see CLAUDE.md, beside src/):
// it starts the app's container there, or recreates it from a newer image, and authorizes
// the app's key on the container's SSH server (see ssh.ts), with the one-time pairing code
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
import https from 'node:https';
import net from 'node:net';
import os from 'node:os';
import { Docker } from './docker/docker.ts';
import type { Container } from './Container.ts';
import { Pairing } from '../pairing.ts';
import { SetupProblem } from '../setupProblem.ts';
import { Ssh } from '../ssh.ts';
import { SshKeys } from '../sshKeys.ts';

export class Setup {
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

  // What tells the host its public IP address: AWS's, which any machine can ask.
  private static readonly PUBLIC_IP = 'https://checkip.amazonaws.com';

  // The port inside the container, as Docker names it.
  private static readonly PORT_KEY = `${Ssh.PORT}/tcp`;

  // This container's ID, in the paths of the files Docker mounts in each, such as
  // /etc/hostname (mountinfo, /proc/self/mountinfo's text), or its hostname, which is the
  // start of the ID unless the container was given another.
  static ownId(mountinfo: string, hostname: string) {
    return /containers\/([0-9a-f]{64})\//.exec(mountinfo)?.[1] ?? hostname;
  }

  // The container's name, from FLOQIX_CONTAINER (text): floqix unless it's given, and one
  // that Docker would take, which its volumes' names start with.
  static containerNameOf(text: string | undefined) {
    if (text === undefined || text === '') return 'floqix';
    if (!/^[a-zA-Z0-9][a-zA-Z0-9_.-]+$/.test(text)) throw new SetupProblem(`FLOQIX_CONTAINER is ${text}, which isn't a container's name.`);
    return text;
  }

  // The port to publish the server on, from FLOQIX_PORT (text): 2222 unless it's given, and
  // 0 for any that's free.
  static portOf(text: string | undefined) {
    if (text === undefined || text === '') return Ssh.PORT;
    const port = Number(text);
    if (!/^\d+$/.test(text) || port > 65535) throw new SetupProblem(`FLOQIX_PORT is ${text}, which isn't a port.`);
    return port;
  }

  // Whether container, the app's from before, can stay as it is: from this image (imageId),
  // with the server published on port, or on any when port is 0.
  static reusable(container: Container, imageId: string, port: number) {
    const bound = container.HostConfig.PortBindings?.[Setup.PORT_KEY] ?? [];
    return container.Image === imageId && bound.some((each) => port === 0 || each.HostPort === String(port));
  }

  // The target of a volume or a bind mount, where it goes in the container, from its
  // bind: the first part after the first that starts with a slash, as
  // "floqix-claude:/home/claude/.claude:ro", "/srv/x:/workspace" and "C:\x:/workspace"
  // each have.
  private static targetOf(bind: string) {
    return bind.split(':').find((part, index) => index > 0 && part.startsWith('/'));
  }

  // What Docker creates the app's container with: from image, its volumes named after
  // name, restarting unless stopped, with the server published on port. When it's
  // recreated from old, the container that was there before, it keeps old's volumes and
  // the environment variables it was given with -e, such as a token for Claude, which are
  // those that aren't old's image's own (imageEnv).
  static settings(name: string, image: string, port: number, old?: { container: Container; imageEnv: string[] }) {
    const binds = [...(old?.container.HostConfig.Binds ?? [])];
    const mounts = [...(old?.container.HostConfig.Mounts ?? [])];
    const taken = new Set([...binds.map(Setup.targetOf), ...mounts.map((mount) => mount.Target)]);
    for (const [suffix, at] of Setup.VOLUMES) if (!taken.has(at)) binds.push(`${name}-${suffix}:${at}`);
    const env = (old?.container.Config.Env ?? []).filter((each) => !old?.imageEnv.includes(each) && !each.startsWith('FLOQIX_'));
    return {
      Image: image,
      Env: env,
      ExposedPorts: { [Setup.PORT_KEY]: {} },
      HostConfig: {
        Binds: binds,
        Mounts: mounts,
        RestartPolicy: { Name: 'unless-stopped' },
        PortBindings: { [Setup.PORT_KEY]: [{ HostPort: port === 0 ? '' : String(port) }] },
        // The server's log has a line for each login attempt, which bots make many of on a
        // host the internet can reach, so it's kept to 30 MB.
        LogConfig: { Type: 'json-file', Config: { 'max-size': '10m', 'max-file': '3' } },
      },
    };
  }

  // The host's hostname (FLOQIX_NAME), as an address in the line the app takes, or null
  // when it isn't one the app would take.
  static nameOf(text: string | undefined) {
    const name = text?.trim();
    return name && /^(?!-)[A-Za-z0-9.-]+$/.test(name) && name.toLowerCase() !== 'localhost' ? name : null;
  }

  // The line to paste in the app (see HostLine in the app): the user to log in as, the
  // host's addresses, each on port, and the server's host key (hostKey), as
  // "claude@my-pc:2222,203.0.113.7:2222 ssh-ed25519 AAAA…". An IPv6 address goes in
  // brackets, before its port.
  static hostLine(addresses: string[], port: number, hostKey: string) {
    const where = addresses.map((address) => `${address.includes(':') ? `[${address}]` : address}:${port}`);
    return `claude@${where.join(',')} ${hostKey}`;
  }

  // This host's public IP address, or null when it can't be found in 5 seconds.
  private static publicIp(): Promise<string | null> {
    return new Promise((resolve) => {
      const asked = https.get(Setup.PUBLIC_IP, { timeout: 5000 }, (reply) => {
        let text = '';
        reply.setEncoding('utf8');
        reply.on('data', (chunk: string) => {
          text += chunk;
        });
        reply.on('end', () => resolve(net.isIP(text.trim()) ? text.trim() : null));
        reply.on('error', () => resolve(null));
      });
      asked.on('timeout', () => asked.destroy());
      asked.on('error', () => resolve(null));
    });
  }

  // What to do when port is already in use on this host.
  private static portInUse(port: number) {
    return new SetupProblem(`Port ${port} is already in use on this host. Run this again with -e FLOQIX_PORT=2223, or another port that's free, before the image's name.`);
  }

  // The port on the host that container's server is published on, or null when it has none,
  // as when it isn't running, or when Docker started it without the port, which it does
  // when the port is one it gave another container of its own choosing, rather than fail.
  private static publishedOn(container: Container) {
    return Number(container.NetworkSettings.Ports?.[Setup.PORT_KEY]?.[0]?.HostPort) || null;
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
    const created = await Docker.create(Setup.settings(name, image, port, old));
    const why = await Docker.tryStart(created);
    if (why !== null || !Setup.publishedOn(await Docker.inspect(created))) {
      await Docker.tryRemove(created);
      if (existing?.State.Running) await Docker.tryStart(existing.Id);
      throw Setup.notStarted(name, port, why ?? 'port is already allocated');
    }
    if (existing) await Docker.remove(existing.Id);
    await Docker.rename(created, name);
    return created;
  }

  // What to do when Docker couldn't start the app's container, named name, with its server
  // on port, for the reason it gave (why): the port is in use, or else what Docker said.
  private static notStarted(name: string, port: number, why: string) {
    if (/already allocated|already in use|not available|only one usage/i.test(why)) return Setup.portInUse(port);
    return new SetupProblem(`Docker couldn't start the ${name} container: ${why}`);
  }

  // The pairing code the command piped setup (piped), or null when it piped none, as an app
  // from before pairing's doesn't.
  static codeOf(piped: string) {
    if (piped.trim() === '') return null;
    const code = Pairing.codeOf(piped);
    if (!code) throw new SetupProblem("What was piped to this command isn't the app's pairing code. Copy the command from the app again.");
    return code;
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

  // Starts the app's container, named name, with the server on port: the one there
  // already, if it can stay as it is (see reusable), or else a new one from setup's own
  // image, self's, in its place (see replace). Gives the container's ID.
  private static async startAppContainer(name: string, self: Container, port: number) {
    const existing = await Docker.containerNamed(name);
    if (existing && Setup.reusable(existing, self.Image, port)) {
      if (!existing.State.Running) await Docker.start(existing.Id);
      return existing.Id;
    }
    return Setup.replace(name, self.Config.Image, port, existing);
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

  // Prints the line to paste in the app (see hostLine) for the app's container, named name,
  // whose server is published on port, with ADDRESS in it when no address was found
  // (addresses), and what the port takes for the app to reach it in a cloud, for an app
  // from before pairing.
  private static printHostLine(name: string, addresses: string[], port: number, hostKey: string) {
    console.log('');
    console.log(`The app can log in to the ${name} container now. Paste this line in its Add a host dialog:`);
    console.log('');
    console.log(Setup.hostLine(addresses.length > 0 ? addresses : ['ADDRESS'], port, hostKey));
    console.log('');
    if (addresses.length === 0) console.log("This host's address couldn't be found: put it in place of ADDRESS.");
    console.log(`The app reaches it on port ${port}: on AWS or another cloud, allow inbound TCP connections on it, such as in its security group.`);
  }

  // Sets this host up for the app whose public key text is, with the pairing code the
  // command piped it (piped), if any (see the top of this file).
  static async run(text: string, env: NodeJS.ProcessEnv = process.env, piped = '') {
    const key = SshKeys.appKey(text);
    if (!key) throw new SetupProblem('Give the app\'s key, as its command does: host-server setup "ssh-ed25519 AAAA… floqix-app".');
    const code = Setup.codeOf(piped);
    const name = Setup.containerNameOf(env.FLOQIX_CONTAINER);
    const port = Setup.portOf(env.FLOQIX_PORT);
    const self = await Setup.ownContainer();
    if (!self) throw new SetupProblem('Run this with docker run, as the app\'s command does, so it can find its own image.');
    const id = await Setup.startAppContainer(name, self, port);
    const hostKey = await Setup.authorizeIn(id, key, code);
    // One kept as it was may have started while its port was in use.
    const published = Setup.publishedOn(await Docker.inspect(id));
    if (!published) throw Setup.portInUse(port);
    if (code) {
      Setup.printReady(name, published);
      return;
    }
    const addresses = [Setup.nameOf(env.FLOQIX_NAME), await Setup.publicIp()].filter((each) => each !== null);
    Setup.printHostLine(name, addresses, published, hostKey);
  }
}

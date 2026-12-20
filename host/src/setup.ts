// host-server setup, which the app's snippet runs on a host (see CLAUDE.md, beside src/):
// it starts the app's container there, or makes it again from a newer image, lets the
// app's key in to the container's SSH server (see ssh.ts), and prints the line to paste
// in the app. It runs in a container of its own, from the image the snippet pulls, as
// root, with Docker's socket, which it runs Docker through as the docker command does:
//
//   docker run --rm --pull always -u root -v /var/run/docker.sock:/var/run/docker.sock
//     -e "FLOQIX_NAME=$(hostname)" ghcr.io/floqix/floqix setup "ssh-ed25519 AAAA… floqix-app"
//
// So every system takes the same command, needing only Docker, and nothing on the host's
// own system changes but its containers. FLOQIX_NAME is the host's name, which a container
// can't see; FLOQIX_CONTAINER and FLOQIX_PORT name the container and its port on the host
// in place of floqix and 2222, as scripts/check.ts sets them, with 0 for any free port.
import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import os from 'node:os';
import type { Container } from './interfaces/Container.ts';
import { SetupProblem } from './setupProblem.ts';
import { Ssh } from './ssh.ts';

// A reply from Docker: its status, and what came with it.
type Reply = { status: number; body: Buffer };

export class Setup {
  // Docker's socket, where the snippet mounts it.
  private static readonly SOCKET = '/var/run/docker.sock';

  // The container's volumes, after its name, and where each goes in it, as the docker run
  // in CLAUDE.md has them.
  private static readonly VOLUMES = [
    ['claude', '/home/claude/.claude'],
    ['workspace', '/workspace'],
    ['server', '/var/lib/host-server'],
  ] as const;

  // What tells the computer's address to the internet, as it sees it: AWS's, which any
  // computer can ask.
  private static readonly PUBLIC_IP = 'https://checkip.amazonaws.com';

  // The port inside the container, as Docker names it.
  private static readonly PORT_KEY = `${Ssh.PORT}/tcp`;

  // Asks Docker, through its socket, as the docker command does: method on path, with body
  // as JSON.
  private static request(method: string, path: string, body?: unknown): Promise<Reply> {
    return new Promise((resolve, reject) => {
      const data = body === undefined ? undefined : Buffer.from(JSON.stringify(body));
      const headers = data ? { 'Content-Type': 'application/json', 'Content-Length': data.length } : {};
      const asked = http.request({ socketPath: Setup.SOCKET, method, path, headers }, (reply) => {
        const chunks: Buffer[] = [];
        reply.on('data', (chunk: Buffer) => chunks.push(chunk));
        reply.on('end', () => resolve({ status: reply.statusCode ?? 0, body: Buffer.concat(chunks) }));
        reply.on('error', reject);
      });
      asked.on('error', (error: NodeJS.ErrnoException) => {
        if (error.code === 'ENOENT' || error.code === 'ECONNREFUSED' || error.code === 'ENOTSOCK') {
          reject(new SetupProblem(`Docker's socket isn't at ${Setup.SOCKET}. Run this with -v ${Setup.SOCKET}:${Setup.SOCKET}, as the app's snippet does.`));
        } else if (error.code === 'EACCES') {
          reject(new SetupProblem("This can't use Docker's socket. Run it with -u root, as the app's snippet does."));
        } else reject(error);
      });
      asked.end(data);
    });
  }

  // What Docker said went wrong in reply, or what it sent.
  private static said(reply: Reply) {
    const text = reply.body.toString('utf8');
    try {
      const parsed: unknown = JSON.parse(text);
      if (parsed && typeof parsed === 'object' && 'message' in parsed && typeof parsed.message === 'string') return parsed.message;
    } catch {
      // Not JSON, so it's said as it is.
    }
    return text.trim();
  }

  // Asks Docker as request does, and gives what it answered, read as JSON, or nothing
  // when it answered with nothing, as to start; or fails with what Docker said.
  private static async docker<T>(method: string, path: string, body?: unknown): Promise<T> {
    const reply = await Setup.request(method, path, body);
    // 304 is a container started or stopped already.
    if (reply.status >= 300 && reply.status !== 304) throw new SetupProblem(`Docker couldn't ${method} ${path}: ${Setup.said(reply)}`);
    // What each call gives is what Docker's API says it answers with.
    return (reply.body.length > 0 ? JSON.parse(reply.body.toString('utf8')) : undefined) as T;
  }

  // The container named name, or null when there's none.
  private static async containerNamed(name: string) {
    const reply = await Setup.request('GET', `/containers/${encodeURIComponent(name)}/json`);
    if (reply.status === 404) return null;
    if (reply.status !== 200) throw new SetupProblem(`Docker couldn't look for the ${name} container: ${Setup.said(reply)}`);
    // What Docker's API says it answers with (see Container).
    return JSON.parse(reply.body.toString('utf8')) as Container;
  }

  // Output that Docker sends for a container without a terminal, as logs and exec do:
  // frames of 8 bytes, the first 1 for its output or 2 for its errors and the last four the
  // size of what follows, as its two streams.
  static demux(raw: Buffer) {
    let stdout = '';
    let stderr = '';
    for (let at = 0; at + 8 <= raw.length; ) {
      const size = raw.readUInt32BE(at + 4);
      const text = raw.subarray(at + 8, at + 8 + size).toString('utf8');
      if (raw[at] === 2) stderr += text;
      else stdout += text;
      at += 8 + size;
    }
    return { stdout, stderr };
  }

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

  // Where a volume or a folder bound in a container goes, from its bind: the first part
  // after the first that starts with a slash, as "floqix-claude:/home/claude/.claude:ro",
  // "/srv/x:/workspace" and "C:\x:/workspace" each have.
  private static targetOf(bind: string) {
    return bind.split(':').find((part, index) => index > 0 && part.startsWith('/'));
  }

  // What Docker makes the app's container with: from image, its volumes named after name,
  // restarting unless stopped, with the server published on port. When it's made again
  // from old, the container that was there before, it keeps old's volumes and the settings
  // it was given with -e, such as a token for Claude, which are those that aren't old's
  // image's own (imageEnv).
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
        // The server's log has a line for each try to sign in, which the internet's robots
        // make many of on a host it can reach, so it's kept to 30 MB.
        LogConfig: { Type: 'json-file', Config: { 'max-size': '10m', 'max-file': '3' } },
      },
    };
  }

  // The host's name (FLOQIX_NAME), as an address in the line the app takes, or null when
  // it isn't one the app would take.
  static nameOf(text: string | undefined) {
    const name = text?.trim();
    return name && /^(?!-)[A-Za-z0-9.-]+$/.test(name) && name.toLowerCase() !== 'localhost' ? name : null;
  }

  // The line to paste in the app (see HostLine in the app): the user to sign in as, the
  // host's addresses, each on port, and the server's key (hostKey), as
  // "claude@my-pc:2222,203.0.113.7:2222 ssh-ed25519 AAAA…". An IPv6 address goes in
  // brackets, before its port.
  static hostLine(addresses: string[], port: number, hostKey: string) {
    const where = addresses.map((address) => `${address.includes(':') ? `[${address}]` : address}:${port}`);
    return `claude@${where.join(',')} ${hostKey}`;
  }

  // The address the internet sees this computer at, or null when it can't be found in 5
  // seconds.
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

  // What to do when port is taken on this computer.
  private static portTaken(port: number) {
    return new SetupProblem(`Port ${port} is taken on this computer. Run this again with -e FLOQIX_PORT=2223, or another port that's free, before the image's name.`);
  }

  // The port on the host that container's server is published on, or null when it has none,
  // as when it isn't running, or when Docker started it without the port, which it does
  // when the port is one it gave another container of its own choosing, rather than fail.
  private static publishedOn(container: Container) {
    return Number(container.NetworkSettings.Ports?.[Setup.PORT_KEY]?.[0]?.HostPort) || null;
  }

  // Starts the app's container, named name, from image, with the server on port, in place
  // of existing, the one there before, if there was one, which stops first, so a newer
  // image takes over its volumes and its port. The new container is made under a name of
  // Docker's choosing, and takes name once it has started with the port published; when it
  // can't, it goes, and existing starts again, as it was. Gives the new container's ID.
  private static async replace(name: string, image: string, port: number, existing: Container | null) {
    let old: { container: Container; imageEnv: string[] } | undefined;
    if (existing) {
      const before = await Setup.request('GET', `/images/${existing.Image}/json`);
      // What Docker's API says it answers with for an image, of which only its Env is read.
      const imageEnv = before.status === 200 ? ((JSON.parse(before.body.toString('utf8')) as { Config?: { Env?: string[] | null } }).Config?.Env ?? []) : [];
      old = { container: existing, imageEnv };
      console.log(`Making the ${name} container again from ${image}, with the volumes it had…`);
      await Setup.docker('POST', `/containers/${existing.Id}/stop?t=30`);
    } else {
      console.log(`Starting the ${name} container, from ${image}…`);
    }
    const made = await Setup.docker<{ Id: string }>('POST', '/containers/create', Setup.settings(name, image, port, old));
    const started = await Setup.request('POST', `/containers/${made.Id}/start`);
    const failed = started.status >= 300 && started.status !== 304;
    if (failed || !Setup.publishedOn(await Setup.docker<Container>('GET', `/containers/${made.Id}/json`))) {
      await Setup.request('DELETE', `/containers/${made.Id}?force=true`);
      if (existing?.State.Running) await Setup.request('POST', `/containers/${existing.Id}/start`);
      const why = failed ? Setup.said(started) : 'port is already allocated';
      if (/already allocated|already in use|not available|only one usage/i.test(why)) throw Setup.portTaken(port);
      throw new SetupProblem(`Docker couldn't start the ${name} container: ${why}`);
    }
    if (existing) await Setup.docker('DELETE', `/containers/${existing.Id}?force=true`);
    await Setup.docker('POST', `/containers/${made.Id}/rename?name=${encodeURIComponent(name)}`);
    return made.Id;
  }

  // Lets key in to the server in the container (id), with host-server authorize, run there
  // as docker exec would, and gives the server's key, once it's taking connections.
  private static async authorizeIn(id: string, key: string) {
    const exec = await Setup.docker<{ Id: string }>('POST', `/containers/${id}/exec`, {
      Cmd: ['host-server', 'authorize', key],
      AttachStdout: true,
      AttachStderr: true,
    });
    const ran = await Setup.request('POST', `/exec/${exec.Id}/start`, { Detach: false, Tty: false });
    const { stdout, stderr } = Setup.demux(ran.body);
    let ended = await Setup.docker<{ Running: boolean; ExitCode: number | null }>('GET', `/exec/${exec.Id}/json`);
    for (let tries = 0; ended.Running && tries < 20; tries++) {
      await new Promise((resolve) => setTimeout(resolve, 100));
      ended = await Setup.docker('GET', `/exec/${exec.Id}/json`);
    }
    const hostKey = stdout.trim();
    if (ended.ExitCode !== 0 || !/^ssh-ed25519 [A-Za-z0-9+/]+={0,3}$/.test(hostKey)) {
      const why = stderr.trim().split('\n').pop() || Setup.said(ran) || `it ended with ${ended.ExitCode}`;
      throw new SetupProblem(`The container couldn't let the app in: ${why}`);
    }
    return hostKey;
  }

  // Sets this host up for the app whose public key text is (see the top of this file).
  static async run(text: string, env: NodeJS.ProcessEnv = process.env) {
    const key = Ssh.appKey(text);
    if (!key) throw new SetupProblem('Give the app\'s key, as its snippet does: host-server setup "ssh-ed25519 AAAA… floqix-app".');
    const name = Setup.containerNameOf(env.FLOQIX_CONTAINER);
    const port = Setup.portOf(env.FLOQIX_PORT);
    let mountinfo = '';
    try {
      mountinfo = fs.readFileSync('/proc/self/mountinfo', 'utf8');
    } catch {
      // Not on Linux, so the hostname is all there is.
    }
    const self = await Setup.containerNamed(Setup.ownId(mountinfo, os.hostname()));
    if (!self) throw new SetupProblem('Run this with docker run, as the app\'s snippet does, so it can find its own image.');
    const existing = await Setup.containerNamed(name);
    let id: string;
    if (existing && Setup.reusable(existing, self.Image, port)) {
      id = existing.Id;
      if (!existing.State.Running) await Setup.docker('POST', `/containers/${id}/start`);
    } else {
      id = await Setup.replace(name, self.Config.Image, port, existing);
    }
    const hostKey = await Setup.authorizeIn(id, key);
    // One kept as it was may have started while its port was taken.
    const published = Setup.publishedOn(await Setup.docker<Container>('GET', `/containers/${id}/json`));
    if (!published) throw Setup.portTaken(port);
    const addresses = [Setup.nameOf(env.FLOQIX_NAME), await Setup.publicIp()].filter((each) => each !== null);
    console.log('');
    console.log(`The app can sign in to the ${name} container now. Paste this line in its Add a host popup:`);
    console.log('');
    console.log(Setup.hostLine(addresses.length > 0 ? addresses : ['ADDRESS'], published, hostKey));
    console.log('');
    if (addresses.length === 0) console.log("This computer's address couldn't be found: put it in place of ADDRESS.");
    console.log(`The app reaches it on port ${published}: on AWS or another cloud, let TCP port ${published} in, as in its security group.`);
  }
}

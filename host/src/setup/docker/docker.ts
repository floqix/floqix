// Docker, asked through its socket, as the docker command asks it, for host-server setup
// (see setup.ts), which runs with the socket: the calls of Docker's API that setup makes,
// each named for what it does. A call that Docker refuses fails with what Docker said, for
// the person who ran setup.
import http from 'node:http';
import { DockerFrames } from './dockerFrames.ts';
import type { Container } from '../Container.ts';
import { SetupProblem } from '../../setupProblem.ts';
import { TriesLeft } from './triesLeft.ts';

// A reply from Docker: its status, and what came with it.
type Reply = { status: number; body: Buffer };

export class Docker {
  // Docker's socket, where the command mounts it.
  private static readonly SOCKET = '/var/run/docker.sock';

  // The container named name, or null when there's none.
  static async containerNamed(name: string) {
    const reply = await Docker.request('GET', `/containers/${encodeURIComponent(name)}/json`);
    if (reply.status === 404) return null;
    if (reply.status !== 200) throw new SetupProblem(`Docker couldn't look for the ${name} container: ${Docker.said(reply)}`);
    // What Docker's API says it answers with (see Container).
    return JSON.parse(reply.body.toString('utf8')) as Container;
  }

  // What Docker says of the container (id) now.
  static inspect(id: string) {
    return Docker.call<Container>('GET', `/containers/${id}/json`);
  }

  // The environment variables that the image (by its ID) sets in its containers, each as
  // NAME=value, or none when Docker can't say.
  static async imageEnv(image: string) {
    const reply = await Docker.request('GET', `/images/${image}/json`);
    // What Docker's API says it answers with for an image, of which only its Env is read.
    return reply.status === 200 ? ((JSON.parse(reply.body.toString('utf8')) as { Config?: { Env?: string[] | null } }).Config?.Env ?? []) : [];
  }

  // Creates a container with settings, as Docker's API takes them, and gives its ID.
  static async create(settings: object) {
    const created = await Docker.call<{ Id: string }>('POST', '/containers/create', settings);
    return created.Id;
  }

  // Starts the container (id), unless it has started already.
  static async start(id: string) {
    await Docker.call('POST', `/containers/${id}/start`);
  }

  // Starts the container (id) as start does, but rather than fail, gives what Docker said
  // went wrong, or null when it started.
  static async tryStart(id: string) {
    const reply = await Docker.request('POST', `/containers/${id}/start`);
    return Docker.failed(reply) ? Docker.said(reply) : null;
  }

  // Stops the container (id), which Docker kills if it hasn't stopped after 30 seconds.
  static async stop(id: string) {
    await Docker.call('POST', `/containers/${id}/stop?t=30`);
  }

  // Removes the container (id), killing it first if it's running.
  static async remove(id: string) {
    await Docker.call('DELETE', `/containers/${id}?force=true`);
  }

  // Removes the container (id) as remove does, but rather than fail when Docker can't, goes
  // on, as when undoing what failed.
  static async tryRemove(id: string) {
    await Docker.request('DELETE', `/containers/${id}?force=true`);
  }

  // Names the container (id) name.
  static async rename(id: string, name: string) {
    await Docker.call('POST', `/containers/${id}/rename?name=${encodeURIComponent(name)}`);
  }

  // Runs command in the container (id), as docker exec does, with the environment
  // variables env, each as NAME=value, which, unlike its arguments, no one else on the
  // host can see, and gives what it printed to stdout, its exit code, and why, for when
  // it went wrong: the last line it printed to stderr, or else what Docker said, or else
  // how it ended.
  static async exec(id: string, command: string[], env: string[] = []) {
    const exec = await Docker.call<{ Id: string }>('POST', `/containers/${id}/exec`, {
      Cmd: command,
      Env: env,
      AttachStdout: true,
      AttachStderr: true,
    });
    const ran = await Docker.request('POST', `/exec/${exec.Id}/start`, { Detach: false, Tty: false });
    const { stdout, stderr } = Docker.demux(ran.body);
    const ended = await Docker.execEnded(exec.Id);
    const why = stderr.trim().split('\n').pop() || Docker.said(ran) || `it exited with code ${ended.ExitCode}`;
    return { stdout, exitCode: ended.ExitCode, why };
  }

  // Output that Docker sends for a container without a terminal, as logs and exec do, in
  // frames (see DockerFrames), as its two streams.
  static demux(raw: Buffer) {
    let stdout = '';
    let stderr = '';
    const frames = new DockerFrames(raw);
    while (frames.hasNextFrame()) {
      const { stream, text } = frames.nextFrame();
      if (stream === 2) stderr += text;
      else stdout += text;
    }
    return { stdout, stderr };
  }

  // What Docker says of the command it runs for exec (by its ID), once it says the command
  // has ended, asking again every 100 ms while it says it's running, up to 20 times.
  private static async execEnded(exec: string) {
    let ended = await Docker.call<{ Running: boolean; ExitCode: number | null }>('GET', `/exec/${exec}/json`);
    const tries = new TriesLeft(20);
    while (ended.Running && tries.takeOne()) {
      await new Promise((resolve) => setTimeout(resolve, 100));
      ended = await Docker.call('GET', `/exec/${exec}/json`);
    }
    return ended;
  }

  // Asks Docker, through its socket, as the docker command does: method on path, with body
  // as JSON.
  private static request(method: string, path: string, body?: unknown): Promise<Reply> {
    return new Promise((resolve, reject) => {
      const data = body === undefined ? undefined : Buffer.from(JSON.stringify(body));
      const headers = data ? { 'Content-Type': 'application/json', 'Content-Length': data.length } : {};
      const asked = http.request({ socketPath: Docker.SOCKET, method, path, headers }, (reply) => {
        const chunks: Buffer[] = [];
        reply.on('data', (chunk: Buffer) => chunks.push(chunk));
        reply.on('end', () => resolve({ status: reply.statusCode ?? 0, body: Buffer.concat(chunks) }));
        reply.on('error', reject);
      });
      asked.on('error', (error: NodeJS.ErrnoException) => {
        if (error.code === 'ENOENT' || error.code === 'ECONNREFUSED' || error.code === 'ENOTSOCK') {
          reject(new SetupProblem(`Docker's socket isn't at ${Docker.SOCKET}. Run this with -v ${Docker.SOCKET}:${Docker.SOCKET}, as the app's command does.`));
        } else if (error.code === 'EACCES') {
          reject(new SetupProblem("This can't use Docker's socket. Run it with -u root, as the app's command does."));
        } else reject(error);
      });
      asked.end(data);
    });
  }

  // Whether Docker answered a request with an error (reply). 304 is a container started
  // or stopped already.
  private static failed(reply: Reply) {
    return reply.status >= 300 && reply.status !== 304;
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
  private static async call<T>(method: string, path: string, body?: unknown): Promise<T> {
    const reply = await Docker.request(method, path, body);
    if (Docker.failed(reply)) throw new SetupProblem(`Docker couldn't ${method} ${path}: ${Docker.said(reply)}`);
    // What each call gives is what Docker's API says it answers with.
    return (reply.body.length > 0 ? JSON.parse(reply.body.toString('utf8')) : undefined) as T;
  }
}

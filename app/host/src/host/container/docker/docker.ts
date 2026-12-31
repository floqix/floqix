// Docker, asked through its socket, as the docker command asks it, for host-server setup
// (see AppContainer), which runs with the socket: the calls of Docker's API that setup makes,
// each named for what it does. A call that Docker refuses fails with what Docker said, for
// the person who ran setup.
import { DockerFrames } from './dockerFrames.ts';
import { DockerSocket } from './dockerSocket.ts';
import type { Container } from '../interfaces/Container.ts';
import { SetupProblem } from '../../setupProblem.ts';
import { TriesLeft } from './triesLeft.ts';

export class Docker {
  // The container named name, or undefined when there's none.
  static async containerNamed(name: string) {
    const reply = await DockerSocket.request('GET', `/containers/${encodeURIComponent(name)}/json`);
    if (reply.status === 404) return undefined;
    if (reply.status !== 200) throw new SetupProblem(`Docker couldn't look for the ${name} container: ${DockerSocket.said(reply)}`);
    // What Docker's API says it answers with (see Container).
    return JSON.parse(reply.body.toString('utf8')) as Container;
  }

  // What Docker says of the container (id) now.
  static inspect(id: string) {
    return DockerSocket.call<Container>('GET', `/containers/${id}/json`);
  }

  // The environment variables that the image (by its ID) sets in its containers, each as
  // NAME=value, or none when Docker can't say.
  static async imageEnv(image: string) {
    const reply = await DockerSocket.request('GET', `/images/${image}/json`);
    // What Docker's API says it answers with for an image, of which only its Env is read.
    return reply.status === 200 ? ((JSON.parse(reply.body.toString('utf8')) as { Config?: { Env?: string[] } }).Config?.Env ?? []) : [];
  }

  // Creates a container with settings, as Docker's API takes them, and gives its ID.
  static async create(settings: object) {
    const created = await DockerSocket.call<{ Id: string }>('POST', '/containers/create', settings);
    return created.Id;
  }

  // Starts the container (id), unless it has started already.
  static async start(id: string) {
    await DockerSocket.call('POST', `/containers/${id}/start`);
  }

  // Starts the container (id) as start does, but rather than fail, gives what Docker said
  // went wrong, or undefined when it started.
  static async tryStart(id: string) {
    const reply = await DockerSocket.request('POST', `/containers/${id}/start`);
    return DockerSocket.failed(reply) ? DockerSocket.said(reply) : undefined;
  }

  // Stops the container (id), which Docker kills if it hasn't stopped after 30 seconds.
  static async stop(id: string) {
    await DockerSocket.call('POST', `/containers/${id}/stop?t=30`);
  }

  // Removes the container (id), killing it first if it's running.
  static async remove(id: string) {
    await DockerSocket.call('DELETE', `/containers/${id}?force=true`);
  }

  // Removes the container (id) as remove does, but rather than fail when Docker can't, goes
  // on, as when undoing what failed.
  static async tryRemove(id: string) {
    await DockerSocket.request('DELETE', `/containers/${id}?force=true`);
  }

  // Names the container (id) name.
  static async rename(id: string, name: string) {
    await DockerSocket.call('POST', `/containers/${id}/rename?name=${encodeURIComponent(name)}`);
  }

  // Runs command in the container (id), as docker exec does, with the environment
  // variables env, each as NAME=value, which, unlike its arguments, no one else on the
  // host can see, and gives what it printed to stdout, its exit code, and why, for when
  // it went wrong: the last line it printed to stderr, or else what Docker said, or else
  // how it ended.
  static async exec(id: string, command: string[], env: string[] = []) {
    const exec = await DockerSocket.call<{ Id: string }>('POST', `/containers/${id}/exec`, {
      Cmd: command,
      Env: env,
      AttachStdout: true,
      AttachStderr: true,
    });
    const ran = await DockerSocket.request('POST', `/exec/${exec.Id}/start`, { Detach: false, Tty: false });
    const { stdout, stderr } = Docker.demux(ran.body);
    const ended = await Docker.execEnded(exec.Id);
    const why = stderr.trim().split('\n').pop() || DockerSocket.said(ran) || `it exited with code ${ended.ExitCode}`;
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
  // Docker says null for an exit code it hasn't got, which reads as a missing one.
  private static async execEnded(exec: string) {
    let ended = await DockerSocket.call<{ Running: boolean; ExitCode?: number }>('GET', `/exec/${exec}/json`);
    const tries = new TriesLeft(20);
    while (ended.Running && tries.takeOne()) {
      await new Promise((resolve) => setTimeout(resolve, 100));
      ended = await DockerSocket.call('GET', `/exec/${exec}/json`);
    }
    return ended;
  }
}

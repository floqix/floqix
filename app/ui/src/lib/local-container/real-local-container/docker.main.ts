// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the local machine's Docker, as its docker command has it: what it says of a
// container, creating, starting, stopping, renaming and removing one, and running a command in
// it. An image, it downloads as DockerImage says.
//
// This is where the app depends on the operating system for it: it runs the docker that's
// installed, found on the PATH, which Docker Desktop puts there on Windows and macOS, and
// Docker Engine's packages on Linux. Where there's none, it fails to start with ENOENT.
// It's the same command on each, and says the same, but for how it says Docker isn't
// running, which SetupProblems puts in words.
import { execFile, spawn } from 'node:child_process';
import { once } from 'node:events';
import type { InspectedContainer } from './InspectedContainer.main.ts';

// Each method takes a container's name or its ID.
export class Docker {
  // How long Docker has to say what it knows of a container, in ms: Docker Desktop can take a
  // question without answering it while it starts.
  private static readonly ANSWER_MS = 10_000;

  // What Docker says of a container, or nothing when there's no such container.
  static async inspect(name: string, signal: AbortSignal) {
    try {
      // docker prints a list, with one for each container it was asked about.
      const [container]: InspectedContainer[] = JSON.parse(await Docker.run(['container', 'inspect', name], signal, Docker.ANSWER_MS));
      return container;
    } catch (error) {
      if (error instanceof Error && /no such container/i.test(error.message)) return undefined;
      throw error;
    }
  }

  // Creates a container from image, which has to be here already, with options, as docker create
  // has them, and gives its ID. It doesn't run until it's started.
  static create(image: string, options: string[]) {
    return Docker.run(['create', '--pull', 'never', ...options, image]);
  }

  // Starts a container that was created, or stopped, unless signal ends that first.
  static async start(name: string, signal?: AbortSignal) {
    await Docker.run(['start', name], signal);
  }

  // Stops a container, once what runs in it has ended, or by force after the ten seconds that
  // Docker gives it.
  static async stop(name: string) {
    await Docker.run(['stop', name]);
  }

  // Gives a container another name.
  static async rename(name: string, newName: string) {
    await Docker.run(['rename', name, newName]);
  }

  // Removes a container, running or not, but not its volumes.
  static async remove(name: string) {
    await Docker.run(['rm', '-f', name]);
  }

  // What follows docker create's --mount for it to mount the local machine's folder source at
  // target. Docker reads it as a line of CSV, so a path with a comma or a quote in it goes
  // between quotes.
  static bindMount(source: string, target: string) {
    const field = `source=${source}`;
    return `type=bind,${/[",]/.test(field) ? `"${field.replaceAll('"', '""')}"` : field},target=${target}`;
  }

  // Runs command in the container called name, joined to its input and output, and resolves
  // with docker's process once it has started. windowsHide stops Windows from opening a
  // console window for it.
  static async exec(name: string, command: string[]) {
    const child = spawn('docker', ['exec', '-i', name, ...command], { windowsHide: true });
    await once(child, 'spawn');
    return child;
  }

  // Runs docker with args, and resolves with what it printed, or rejects with what it said
  // went wrong, or, when it has said nothing after timeoutMs, if that's given, with why
  // that would be. signal ends it, if there's one.
  private static run(args: string[], signal?: AbortSignal, timeoutMs = 0) {
    const done = Promise.withResolvers<string>();
    execFile('docker', args, { windowsHide: true, signal, timeout: timeoutMs }, (error, stdout, stderr) => {
      if (!error) done.resolve(stdout.trim());
      else if (stderr.trim()) done.reject(new Error(stderr.trim()));
      else done.reject(error.killed ? new Error('It may still be starting.') : error);
    });
    return done.promise;
  }
}

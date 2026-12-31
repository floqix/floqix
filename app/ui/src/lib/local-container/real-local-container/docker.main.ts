// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the local machine's Docker, as its docker command has it: what state a container
// is in, creating, starting and removing one, and running a command in it. An image, it
// downloads as DockerImage says.
//
// This is where the app depends on the operating system for it: it runs the docker that's
// installed, found on the PATH, which Docker Desktop puts there on Windows and macOS, and
// Docker Engine's packages on Linux. Where there's none, it fails to start with ENOENT.
// It's the same command on each, and says the same, but for how it says Docker isn't
// running, which SetupProblems puts in words.
import { execFile, spawn } from 'node:child_process';
import { once } from 'node:events';

export class Docker {
  // How long Docker has to say what state a container is in, in ms: Docker Desktop can take a
  // question without answering it while it starts.
  private static readonly ANSWER_MS = 10_000;

  // The status of the container called name, as Docker says it, such as running or exited, or
  // nothing when there's no such container.
  static async statusOf(name: string, signal: AbortSignal) {
    try {
      return await Docker.run(['container', 'inspect', '--format', '{{.State.Status}}', name], signal, Docker.ANSWER_MS);
    } catch (error) {
      if (error instanceof Error && /no such container/i.test(error.message)) return undefined;
      throw error;
    }
  }

  // Creates a container from image, with options, as docker run has them, and starts it.
  static async create(image: string, options: string[], signal: AbortSignal) {
    await Docker.run(['run', '-d', ...options, image], signal);
  }

  // Removes the container called name, running or not, but not its volumes.
  static async remove(name: string, signal: AbortSignal) {
    await Docker.run(['rm', '-f', name], signal);
  }

  // Starts the container called name again, which was stopped.
  static async start(name: string, signal: AbortSignal) {
    await Docker.run(['start', name], signal);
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
  // that would be. signal ends it.
  private static run(args: string[], signal: AbortSignal, timeoutMs = 0) {
    const done = Promise.withResolvers<string>();
    execFile('docker', args, { windowsHide: true, signal, timeout: timeoutMs }, (error, stdout, stderr) => {
      if (!error) done.resolve(stdout.trim());
      else if (stderr.trim()) done.reject(new Error(stderr.trim()));
      else done.reject(error.killed ? new Error('It may still be starting.') : error);
    });
    return done.promise;
  }
}

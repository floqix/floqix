// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the local machine's Docker, which the app finds, starts and reaches its
// container with, without SSH, as the user agreed.
//
// This is where the app depends on the operating system for it: it runs the docker that's
// installed, found on the PATH, which Docker Desktop puts there on Windows and macOS, and
// Docker Engine's packages on Linux. Where there's none, it fails to start with ENOENT.
// It's the same command on each, and says the same, but for how it says Docker isn't
// running, which SetupProblems puts in words.
import { execFile, spawn } from 'node:child_process';
import { once } from 'node:events';
import type { ContainerState } from '../container-state/containerState.main.ts';
import { ContainerStates } from '../container-state/containerStates.main.ts';
import { ContainerImage } from '../containerImage.ts';
import type { PullLine } from '../interfaces/PullLine.main.ts';
import { ImagePull } from './imagePull.main.ts';

export class Docker {
  // How long Docker has to say whether the container is there, in ms: Docker Desktop can
  // take a question without answering it while it starts.
  private static readonly ANSWER_MS = 10_000;

  // The container's volumes, after its name, and where each goes in it, as the host's
  // setup creates them (see AppContainer.VOLUMES in
  // app/host/src/host-server-setup/container/appContainer.ts), so a container the app started
  // and one a command did keep the same things.
  private static readonly VOLUMES = [
    ['home', '/home/claude'],
    ['claude', '/home/claude/.claude'],
    ['workspace', '/workspace'],
    ['server', '/var/lib/host-server'],
  ] as const;

  private readonly container: string;

  // The Docker with the app's container in it, which is named floqix unless it's given
  // another name, as a check of all this on a machine that has the app's container needs.
  constructor(container = 'floqix') {
    this.container = container;
  }

  // Whether the container is there, or a rejection with what docker said when Docker can't
  // tell, as when it isn't running, or an error with the code ENOENT when there's no docker.
  async find(signal: AbortSignal): Promise<ContainerState> {
    try {
      const state = await Docker.run(['container', 'inspect', '--format', '{{.State.Status}}', this.container], signal, Docker.ANSWER_MS);
      return state === 'running' || state === 'restarting' ? ContainerStates.RUNNING : ContainerStates.STOPPED;
    } catch (error) {
      if (error instanceof Error && /no such container/i.test(error.message)) return ContainerStates.MISSING;
      throw error;
    }
  }

  // Downloads the container's image, the latest, handing onLine each line Docker
  // says of it.
  pull(onLine: (line: PullLine) => void, signal: AbortSignal) {
    return ImagePull.run(ContainerImage.NAME, ContainerImage.TAG, onLine, signal);
  }

  // Creates the container and starts it, from the image that's here, which docker
  // downloads itself when there's none.
  async create(signal: AbortSignal) {
    await Docker.run(this.createArgs(), signal);
  }

  // Removes the container, running or not, but not its volumes, which a container created
  // after it takes up, as one recreated from a newer image does.
  async remove(signal: AbortSignal) {
    await Docker.run(['rm', '-f', this.container], signal);
  }

  // Starts the container again, which was stopped.
  async start(signal: AbortSignal) {
    await Docker.run(['start', this.container], signal);
  }

  // Joins a connection to the host server in the container, as ssh does on a remote host
  // (see Ssh.connect and app/host/CLAUDE.md), once docker has started: docker exec -i floqix
  // host-server connect. windowsHide stops Windows from opening a console window for it.
  async connect() {
    const child = spawn('docker', ['exec', '-i', this.container, 'host-server', 'connect'], { windowsHide: true });
    await once(child, 'spawn');
    return child;
  }

  // What create hands docker, for tests: the container as the host's setup creates it
  // (see AppContainer.settings), but with no port of the local machine's, as the app reaches it
  // with docker, so nothing else on the network does.
  createArgs() {
    return [
      'run',
      '-d',
      '--name',
      this.container,
      '--restart',
      'unless-stopped',
      ...Docker.VOLUMES.flatMap(([suffix, at]) => ['-v', `${this.container}-${suffix}:${at}`]),
      '--log-driver',
      'json-file',
      '--log-opt',
      'max-size=10m',
      '--log-opt',
      'max-file=3',
      ContainerImage.NAME,
    ];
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

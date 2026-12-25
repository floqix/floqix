// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the app's local backend, a host server (see host/CLAUDE.md, at the repository's
// root) that runs the chats' claudes on the local machine, as one in a container or on an
// SSH host runs them there. It's a program of its own, which the app starts the first time
// it's needed and which stays, as the user asked, once the app has closed, so Claude works
// on meanwhile, and the app finds it again when it opens (open).
//
// It runs on the app's own Electron, as plain Node, so there's nothing else to install (see
// BackendProgram). Its folder has its records, its log and its address (see BackendAddress).
//
// The app that opens may be another version than the one that started the backend. It then
// replaces the backend, unless a claude works there, which it leaves until the app next
// opens. One that speaks another version of the protocol is replaced all the same, as the
// app can't use it.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { HostServerConnection } from '../hostServerConnection.main.ts';
import { BackendAddress } from './backendAddress.main.ts';
import { BackendSocket } from './backendSocket.main.ts';
import type { LocalBackendOptions } from './LocalBackendOptions.main.ts';

export class LocalBackend {
  // How long the backend may take to answer once it's started, how often the app tries
  // meanwhile, and how long it may take to stop, in ms, which gives its processes the time
  // they get to end (see Processes.shutdown in host/src/processes/processes.ts).
  private static readonly START_MS = 20_000;
  private static readonly TRY_MS = 50;
  private static readonly STOP_MS = 10_000;

  private readonly options: LocalBackendOptions;
  private readonly address: string;
  private readonly log: string;
  // Whether the backend is one the app has checked already, so that two copies of the app
  // of different versions don't go on replacing each other's.
  private checked = false;

  constructor(options: LocalBackendOptions) {
    fs.mkdirSync(options.folder, { recursive: true });
    this.options = options;
    this.address = BackendAddress.in(options.folder);
    this.log = path.join(options.folder, 'backend.log');
  }

  // Opens a connection to the backend, which is started first when it isn't running, or
  // rejects with why it couldn't.
  async open() {
    const running = await this.reachRunning();
    this.checked = true;
    if (running) return running;
    this.start();
    return this.reachStarted();
  }

  // Stops the backend and every claude it runs, if it's running, and resolves once it has
  // stopped, or STOP_MS has passed.
  async stop() {
    const socket = await BackendSocket.connect(this.address);
    if (!socket) return;
    const { stdin } = socket;
    stdin.on('error', () => {});
    const closed = new Promise<void>((resolve) => stdin.once('close', () => resolve()));
    // Its answer isn't needed, but has to be read for the end of the connection to come.
    stdin.resume();
    stdin.write(`${JSON.stringify({ id: 'stop', method: 'stop', params: {} })}\n`);
    await Promise.race([closed, sleep(LocalBackend.STOP_MS, undefined, { ref: false })]);
    socket.kill();
  }

  // A connection to the backend that's running, or undefined when there's none, or it had to
  // be replaced (see the top of this file).
  private async reachRunning() {
    const socket = await BackendSocket.connect(this.address);
    if (!socket) return undefined;
    let connection;
    try {
      connection = await HostServerConnection.open(socket, 'local-machine');
      if (this.checked || connection.build === this.options.build || (await LocalBackend.isBusy(connection))) return connection;
    } catch {
      // It can't be used, such as one that speaks another version of the protocol.
    }
    connection?.close();
    await this.stop();
    return undefined;
  }

  // Whether the backend that connection reaches runs any claude.
  private static async isBusy(connection: HostServerConnection) {
    const { processes } = await connection.request('list', {});
    return processes.some((each) => each.running);
  }

  // Starts the backend, apart from the app, so it runs on once the app has quit, in its own
  // folder, so it keeps no other from being moved or deleted. What it says goes to its log,
  // which starts afresh.
  private start() {
    const { folder, program, build } = this.options;
    const log = fs.openSync(this.log, 'w');
    const child = spawn(program.command, program.args, {
      cwd: folder,
      detached: true,
      stdio: ['ignore', log, log],
      windowsHide: true,
      env: {
        ...LocalBackend.ownEnvironment(),
        ELECTRON_RUN_AS_NODE: '1',
        HOST_SERVER_KIND: 'local-machine',
        HOST_SERVER_SOCKET: this.address,
        HOST_SERVER_DATA: path.join(folder, 'processes'),
        HOST_SERVER_BUILD: build,
      },
    });
    fs.closeSync(log);
    // One that can't start never answers, which reachStarted says.
    child.on('error', (error) => console.error(`Couldn't start the local backend: ${error.message}`));
    child.unref();
  }

  // The app's environment, without NODE_OPTIONS, which wherever the app was started from may
  // set for another program, such as a debugger's. Each claude gets its own with the request
  // that starts it.
  private static ownEnvironment() {
    return Object.fromEntries(Object.entries(process.env).filter(([name]) => name.toUpperCase() !== 'NODE_OPTIONS'));
  }

  // A connection to the backend just started, once it answers.
  private async reachStarted() {
    const until = Date.now() + LocalBackend.START_MS;
    while (Date.now() < until) {
      const socket = await BackendSocket.connect(this.address);
      if (socket) return HostServerConnection.open(socket, 'local-machine');
      await sleep(LocalBackend.TRY_MS);
    }
    throw new Error(`It didn't start. Its log is at ${this.log}.`);
  }
}

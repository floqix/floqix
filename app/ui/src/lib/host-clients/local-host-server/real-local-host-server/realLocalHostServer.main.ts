// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the host server on the local machine, which runs in a process of its own (see
// HostServerProcess).
import { LocalHostServer } from '../localHostServer.main.ts';
import { HostServerProcess } from './hostServerProcess.main.ts';

export class RealLocalHostServer extends LocalHostServer {
  private readonly main: string;
  private readonly dataFolder: string;
  // The process it last started in, once it has been started.
  private process?: HostServerProcess;

  // The host server whose program is the file main, which keeps in dataFolder what outlasts it
  // (see StdioCommandHandler in app/host/src/command-handlers/stdio/).
  constructor(main: string, dataFolder: string) {
    super();
    this.main = main;
    this.dataFolder = dataFolder;
  }

  async start() {
    this.process = await HostServerProcess.start(this.main, this.dataFolder);
    return this.process;
  }

  async ended() {
    await this.process?.ended;
  }
}

// host-server stdio: runs the server for the app that started it as a child process, on the
// local machine, with its own stdin and stdout as their one connection. It listens nowhere, so
// nothing else can reach it, and it ends with the app: once its stdin or stdout has closed, as
// they do however the app ends, or a signal tells it to stop, it ends every process it runs
// and goes. Its records of those are only for as long as it runs, in a temporary folder. The
// events that its event bus receives outlast it, in the data folder that the app gives it.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { finished } from 'node:stream';
import { BusEventStore } from '../../busEventStore.ts';
import { EventBus } from '../../event-bus/eventBus.ts';
import { RealHealthChecks } from '../../health-checks/real-health-checks/realHealthChecks.ts';
import { HostHealth } from '../../hostHealth.ts';
import { MessageDispatcher } from '../../messageDispatcher.ts';
import { Processes } from '../../processes/processes.ts';
import { Connection } from '../../server/connection/connection.ts';
import { ServerLog } from '../../serverLog.ts';
import { ServerSettings } from '../../server-settings/serverSettings.ts';
import { StopSignals } from '../stopSignals.ts';
import { CommandHandler } from '../commandHandler.ts';
import type { CommandInput } from '../commandInput.ts';
import { CommandOutput } from '../commandOutput.ts';

export class StdioCommandHandler extends CommandHandler {
  isMatch(given: CommandInput) {
    return given.command === 'stdio' && given.args.length === 0;
  }

  async handle() {
    const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-host-server-'));
    const busEvents = new BusEventStore(() => ServerSettings.DATA, ServerLog.write);
    const eventBus = new EventBus(ServerLog.write, busEvents);
    const processes = new Processes({ dataDir, browser: ServerSettings.BROWSER, eventBus, log: ServerLog.write });
    new MessageDispatcher(processes, eventBus);
    // It leaves out the memory, which only Linux says enough of (see MemoryCheck).
    const health = new HostHealth(new RealHealthChecks({ memory: false }), eventBus, ServerLog.write);
    // The app's own host server, so it has no version of its own to tell the app, and is updated
    // with the app rather than by itself.
    new Connection(process.stdin, process.stdout, processes, ServerLog.write, { kind: ServerSettings.KIND, version: '', health, busEvents });
    StopSignals.onStop(async () => {
      await processes.shutdown();
      busEvents.close();
      fs.rmSync(dataDir, { recursive: true, force: true, maxRetries: 10 });
    });
    for (const stream of [process.stdin, process.stdout]) finished(stream, () => StopSignals.stop());
    return new CommandOutput(0);
  }
}

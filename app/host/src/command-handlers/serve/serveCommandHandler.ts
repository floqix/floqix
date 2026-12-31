// host-server with no command: runs the server until it's told to stop, as docker stop and
// systemctl stop do, with SIGTERM. Then it ends every process it runs, which records how each
// ended, before it goes. It runs the SSH server too, once a key has been authorized, proves the
// pairing codes that apps' commands left, dispatches the messages to Claude that come in,
// checks its host's health for the apps that ask, stores the events that its event bus receives,
// and updates itself when an app asks, which stops it in the same way.
// What it does as it starts on one kind of host alone, a setting turns on (see ServerSettings).
import { BusEventStore } from '../../busEventStore.ts';
import { RealClaudeCli } from '../../claude-cli/realClaudeCli.ts';
import { EventBus } from '../../event-bus/eventBus.ts';
import { RealHealthChecks } from '../../health-checks/real-health-checks/realHealthChecks.ts';
import { RealHostServerUpdater } from '../../host-server-updater/real-host-server-updater/realHostServerUpdater.ts';
import { HostHealth } from '../../hostHealth.ts';
import { MessageDispatcher } from '../../messageDispatcher.ts';
import { PairingCodes } from '../../pairing-codes/pairingCodes.ts';
import { Processes } from '../../processes/processes.ts';
import { Server } from '../../server/server.ts';
import { ServerLog } from '../../serverLog.ts';
import { ServerSettings } from '../../server-settings/serverSettings.ts';
import { SshHost } from '../../host/ssh-host/sshHost.ts';
import { SshServer } from '../../ssh-server/sshServer.ts';
import { StopSignals } from '../stopSignals.ts';
import { CommandHandler } from '../commandHandler.ts';
import type { CommandInput } from '../commandInput.ts';
import { ServeCommandOutput } from './serveCommandOutput.ts';

export class ServeCommandHandler extends CommandHandler {
  isMatch(given: CommandInput) {
    return given.command === 'serve' && given.args.length === 0;
  }

  async handle() {
    const { SOCKET, DATA, BROWSER, KIND, VERSION, ARCHIVE, LOGIN, UPDATE_CLAUDE } = ServerSettings;
    if (LOGIN) await SshHost.enterLoginEnvironment();
    const busEvents = new BusEventStore(() => DATA, ServerLog.write);
    const eventBus = new EventBus(ServerLog.write, busEvents);
    const processes = new Processes({ dataDir: DATA, browser: BROWSER, eventBus, log: ServerLog.write });
    new MessageDispatcher(processes, eventBus);
    const health = new HostHealth(new RealHealthChecks({ dataDir: DATA, memory: true }), eventBus, ServerLog.write);
    const updater = new RealHostServerUpdater({ archive: ARCHIVE, kind: KIND, version: VERSION, stop: StopSignals.stop, log: ServerLog.write });
    const server = await Server.listen(SOCKET, processes, ServerLog.write, new PairingCodes(DATA), KIND, VERSION, health, updater, busEvents);
    ServerLog.write(`listening at ${SOCKET}, with its records in ${DATA}`);
    const sshServer = new SshServer(DATA, ServerLog.write);
    sshServer.start();
    if (UPDATE_CLAUDE) new RealClaudeCli().update(ServerLog.write);
    StopSignals.onStop(async (signal) => {
      ServerLog.write(`${signal}: ending every process`);
      sshServer.stop();
      server.close();
      await processes.shutdown();
      busEvents.close();
    });
    return new ServeCommandOutput();
  }
}

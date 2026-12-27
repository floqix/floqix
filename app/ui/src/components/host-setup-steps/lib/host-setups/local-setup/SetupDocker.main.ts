import type { ContainerState } from '../../../../../lib/docker/docker.main.ts';
import type { ConnectCommand } from '../../../../../lib/hostServerConnection.main.ts';
import type { PullLine } from '../../../../../lib/interfaces/PullLine.main.ts';

// What setting up the app's container on the local machine asks of Docker (see LocalSetup),
// which Docker does for real, and MockDocker and the tests' ScriptedDocker do as they're
// told: whether the container is there (find); downloading its image, handing onLine each
// line Docker says of it (pull); creating it, removing it and starting it again; and joining
// a connection to the host server in it (connect). signal ends each.
export interface SetupDocker {
  find(signal: AbortSignal): Promise<ContainerState>;
  pull(onLine: (line: PullLine) => void, signal: AbortSignal): Promise<unknown>;
  create(signal: AbortSignal): Promise<void>;
  remove(signal: AbortSignal): Promise<void>;
  start(signal: AbortSignal): Promise<void>;
  connect(): Promise<ConnectCommand>;
}

// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the base class of the app's container on the local machine, which the app finds,
// creates, starts and connects to itself, without SSH, as the user agreed: the real one
// (RealLocalContainer), which Docker runs; a mock of it, in an app started with --mock-hosts
// (MockLocalContainer); and the one that the tests script (ScriptedLocalContainer).
import type { ConnectCommand } from '../hostServerConnection.main.ts';
import type { ContainerState } from './container-state/containerState.main.ts';
import type { PullLine } from './PullLine.main.ts';

export abstract class LocalContainer {
  // Joins a connection to the host server in the container, once what joins it has started, or
  // rejects with what kept that from starting.
  abstract connect(): Promise<ConnectCommand>;

  // What state the container is in, or a rejection with what Docker said when it can't tell,
  // as when it isn't running, or an error with the code ENOENT when there's no Docker.
  abstract find(signal: AbortSignal): Promise<ContainerState>;

  // Downloads the container's image, the latest, handing onLine each line Docker says of it.
  abstract downloadImage(onLine: (line: PullLine) => void, signal: AbortSignal): Promise<void>;

  // Creates the container and starts it, from the image that's here, which Docker downloads
  // itself when there's none.
  abstract create(signal: AbortSignal): Promise<void>;

  // Removes the container, running or not, but not its volumes, which a container created
  // after it takes up, as one recreated from a newer image does.
  abstract remove(signal: AbortSignal): Promise<void>;

  // Starts the container again, which was stopped.
  abstract start(signal: AbortSignal): Promise<void>;
}

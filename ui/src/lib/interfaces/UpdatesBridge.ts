import type { Unsubscribe } from '../bridge.ts';
import type { UpdateStatus } from './UpdateStatus.ts';

// The latest version of the app, which the main process looks for on GitHub, and
// installing a version in place of the one running (see appUpdates.main.ts).
export interface UpdatesBridge {
  // What the app knows about its updates so far.
  status(): Promise<UpdateStatus>;
  // Looks on GitHub now, and resolves with what the app knows once it has.
  check(): Promise<UpdateStatus>;
  // Starts installing version, the latest or a recent one: downloads it, in place of any
  // other version on its way. Resolves with what the app knows once it has started.
  install(version: string): Promise<UpdateStatus>;
  // Quits the app, installs the version on its way, and starts the app again, once that
  // version is ready.
  restart(): Promise<void>;
  // Drops the version on its way, and resolves with what the app knows then.
  cancel(): Promise<UpdateStatus>;
  // Calls listener(status) after each look, whoever asked for it, and each time the
  // version on its way changes or comes further.
  onStatus(listener: (status: UpdateStatus) => void): Unsubscribe;
}

import type { Unsubscribe } from '../bridge.ts';
import type { UpdateStatus } from './UpdateStatus.ts';

// The latest version of the app, which the main process looks for on GitHub (see
// appUpdates.main.ts).
export interface UpdatesBridge {
  // What the app knows about its updates so far.
  status(): Promise<UpdateStatus>;
  // Looks on GitHub now, and resolves with what the app knows once it has.
  check(): Promise<UpdateStatus>;
  // Calls listener(status) after each look, whoever asked for it.
  onStatus(listener: (status: UpdateStatus) => void): Unsubscribe;
}

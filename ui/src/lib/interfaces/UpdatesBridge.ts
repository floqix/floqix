import type { Unsubscribe } from '../bridge.ts';
import type { AppUpdate } from './AppUpdate.ts';

// A newer version of the app, which the main process looks for on GitHub (see
// UpdateBanner.main.ts).
export interface UpdatesBridge {
  // The newer version found so far, or null while there's none.
  latest(): Promise<AppUpdate | null>;
  // Calls listener(update) each time a look finds a newer version than it found before.
  onFound(listener: (update: AppUpdate) => void): Unsubscribe;
}

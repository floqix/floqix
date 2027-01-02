// Runs in the main process (see the top of main.ts): says which desktop the app opens what's
// outside its window on: the system's, or in an app started with --hidden, a mock of it.
import { AppFlags } from '../app-flags/appFlags.main.ts';
import type { Desktop } from './desktop.main.ts';
import { MockDesktop } from './mockDesktop.main.ts';
import { RealDesktop } from './realDesktop.main.ts';

export class DesktopProvider {
  // The system's desktop.
  static get(): Desktop {
    return AppFlags.HIDDEN.isGiven() ? new MockDesktop(AppFlags.PICK_FOLDER.value()) : new RealDesktop();
  }
}

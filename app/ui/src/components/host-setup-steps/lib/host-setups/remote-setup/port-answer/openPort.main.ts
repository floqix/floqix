// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: something accepts connections at the host's address and port.
import type { RemoteSetupState } from '../../../../../../lib/bridge.ts';
import { PortAnswer } from './portAnswer.main.ts';

export class OpenPort extends PortAnswer {
  isOpen() {
    return true;
  }

  // RemoteSetup stops looking once it finds this, so it never says it, but were it to, it's
  // still looking until it has connected.
  lookState(): RemoteSetupState {
    return { step: 'look', found: 'looking' };
  }
}

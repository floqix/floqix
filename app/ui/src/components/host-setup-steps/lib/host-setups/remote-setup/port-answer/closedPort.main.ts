// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the host answered, with nothing listening on the port.
import type { RemoteSetupState } from '../../../../../../lib/bridge.ts';
import { PortAnswer } from './portAnswer.main.ts';

export class ClosedPort extends PortAnswer {
  lookState(): RemoteSetupState {
    return { step: 'look', found: 'port-closed' };
  }
}

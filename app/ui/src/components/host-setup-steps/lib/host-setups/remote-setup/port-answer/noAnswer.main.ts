// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: nothing answered at the host's address and port.
import type { RemoteSetupState } from '../../../../../../lib/bridge.ts';
import { PortAnswer } from './portAnswer.main.ts';

export class NoAnswer extends PortAnswer {
  lookState(): RemoteSetupState {
    return { step: 'look', found: 'no-answer' };
  }
}

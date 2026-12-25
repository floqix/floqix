// The app or the server has closed its end, or the server couldn't be reached.
import { CommandOutput } from '../commandOutput.ts';

export class ConnectCommandOutput extends CommandOutput {
  constructor(reached: boolean) {
    super(reached ? 0 : 1);
  }
}

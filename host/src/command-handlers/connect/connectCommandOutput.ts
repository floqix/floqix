// The app or the server has closed its end, or the app didn't reach the server (reached).
import { CommandOutput } from '../commandOutput.ts';

export class ConnectCommandOutput extends CommandOutput {
  constructor(reached: boolean) {
    super(reached ? 0 : 1);
  }
}

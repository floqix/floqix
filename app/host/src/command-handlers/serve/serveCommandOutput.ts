// The server is listening, and goes on until it's told to stop.
import { CommandOutput } from '../commandOutput.ts';

export class ServeCommandOutput extends CommandOutput {
  constructor() {
    super(0);
  }
}

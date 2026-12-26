// The server has taken the page. Handing it over fails when the server doesn't.
import { CommandOutput } from '../commandOutput.ts';

export class OpenLinkCommandOutput extends CommandOutput {
  constructor() {
    super(0);
  }
}

// host-server open-link <url>: the page to open, and the name of the process that opens it,
// which claude's environment has in HOST_SERVER_PROCESS.
import { CommandInput } from '../commandInput.ts';

export class OpenLinkCommandInput extends CommandInput {
  readonly url: string;
  readonly process: string;

  constructor(given: CommandInput) {
    super(given.command, given.args);
    this.url = given.args.join(' ');
    this.process = process.env.HOST_SERVER_PROCESS ?? '';
  }
}

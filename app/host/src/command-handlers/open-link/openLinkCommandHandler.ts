// host-server open-link <url>: hands the server a page that claude opens in a browser, for the
// app to open (see OpenedLink).
import { OpenedLink } from './openedLink.ts';
import { ServerSettings } from '../../server-settings/serverSettings.ts';
import { CommandHandler } from '../commandHandler.ts';
import type { CommandInput } from '../commandInput.ts';
import { OpenLinkCommandInput } from './openLinkCommandInput.ts';
import { OpenLinkCommandOutput } from './openLinkCommandOutput.ts';

export class OpenLinkCommandHandler extends CommandHandler {
  isMatch(given: CommandInput) {
    return given.command === 'open-link';
  }

  async handle(given: CommandInput) {
    const input = new OpenLinkCommandInput(given);
    await OpenedLink.handOver(ServerSettings.SOCKET, input.process, input.url);
    return new OpenLinkCommandOutput();
  }
}

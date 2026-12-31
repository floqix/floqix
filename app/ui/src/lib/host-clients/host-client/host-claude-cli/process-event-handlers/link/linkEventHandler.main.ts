// A page claude opened in a browser, for the app to open.
import type { LinkEventBody } from '../../../../../../../../host/src/protocol/interfaces/LinkEventBody.ts';
import type { ProcessEvent } from '../../../../../../../../host/src/protocol/interfaces/ProcessEvent.ts';
import { Protocol } from '../../../../../../../../host/src/protocol/protocol.ts';
import type { ClaudeCli } from '../../../../../claude-cli/claudeCli.main.ts';
import { ProcessEventHandler } from '../processEventHandler.main.ts';

type LinkEvent = ProcessEvent & LinkEventBody;

export class LinkEventHandler extends ProcessEventHandler<LinkEvent> {
  private readonly claude: ClaudeCli;

  constructor(claude: ClaudeCli) {
    super();
    this.claude = claude;
  }

  isMatch(given: ProcessEvent): given is LinkEvent {
    return Protocol.isLink(given);
  }

  handle(given: LinkEvent) {
    this.claude.emit('link', given.url);
  }
}

// A page claude opened in a browser, for the app to open.
import type { LinkProcessEvent } from '../../../../../../../../host/src/interfaces/LinkProcessEvent.ts';
import type { ProcessEvent } from '../../../../../../../../host/src/protocol.ts';
import type { ClaudeCli } from '../../../../../claude-cli/claudeCli.main.ts';
import { ProcessEventHandler } from '../processEventHandler.main.ts';

export class LinkEventHandler extends ProcessEventHandler<LinkProcessEvent> {
  private readonly claude: ClaudeCli;

  constructor(claude: ClaudeCli) {
    super();
    this.claude = claude;
  }

  isMatch(given: ProcessEvent): given is LinkProcessEvent {
    return given.type === 'link';
  }

  handle(given: LinkProcessEvent) {
    this.claude.emit('link', given.url);
  }
}

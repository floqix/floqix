// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a claude started only to say what a session would have, before the session's own
// claude has started (see SlashCommandLookup and CustomizationsLookup), as the session's
// would be (see ClaudeStart.startForLookup), on the local machine or on a host. It's asked
// with control requests, which claude answers at once, without calling the model, and lets
// claude end once there's nothing more to ask, or once claude has had its time.
import type { ClaudeCli } from '../../../../lib/claude-cli/claudeCli.main.ts';
import { JsonLines } from '../../../../lib/jsonLines.main.ts';
import { ControlRequests } from '../controlRequests.main.ts';
import type { ControlResponse } from '../../../../lib/claude-client/interfaces/ControlResponse.main.ts';
import type { StreamMessage } from '../../../../lib/claude-client/interfaces/StreamMessage.main.ts';

export class LookupClaude {
  // How long claude has to answer everything it's asked: it answers at once, once it has
  // started, which can take a few seconds, more on a host.
  static readonly ANSWER_MS = 30_000;

  private readonly cli: ClaudeCli;
  private readonly requests: ControlRequests;
  // What claude prints on stdout: stream-json, with the fields StreamMessage names.
  private readonly printed = new JsonLines<StreamMessage>();
  private readonly timer: NodeJS.Timeout;
  private ended = false;

  // cli is the claude, which has just been started for this alone.
  constructor(cli: ClaudeCli) {
    this.cli = cli;
    this.requests = new ControlRequests(cli);
    this.timer = setTimeout(this.end, LookupClaude.ANSWER_MS);
    cli.on('stdout', (chunk) => {
      for (const message of this.printed.read(chunk)) this.read(message);
    });
    cli.on('error', this.end);
    cli.on('close', this.end);
  }

  // Asks claude request, a control request, and resolves with what it says back, or with
  // undefined when it can't say: when it doesn't know the request, isn't installed, or didn't
  // answer in time.
  ask(request: Record<string, unknown>): Promise<ControlResponse['response']> {
    if (this.ended) return Promise.resolve(undefined);
    const answer = Promise.withResolvers<ControlResponse['response']>();
    this.requests.ask('lookup', request, ({ subtype, response }) => answer.resolve(subtype === 'success' ? response : undefined));
    return answer.promise;
  }

  // Lets claude end, as closing its stdin does, once there's nothing more to ask it.
  readonly end = () => {
    if (this.ended) return;
    this.ended = true;
    clearTimeout(this.timer);
    this.cli.end();
    this.requests.end();
  };

  // Takes in a message claude printed (message), of which only its answers matter here.
  private read(message: StreamMessage) {
    if (message.type === 'control_response' && message.response) this.requests.answered(message.response);
  }
}

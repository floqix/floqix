import type { SlashCommand } from '../../../../lib/bridge.ts';
import type { ClaudeCli } from '../../../../lib/claude-cli/claudeCli.main.ts';
import type { HostConnection } from '../../../../lib/host-connection/hostConnection.main.ts';
import { JsonLines } from '../../../../lib/jsonLines.main.ts';
import { ControlRequests } from '../controlRequests.main.ts';
import type { StreamMessage } from '../interfaces/StreamMessage.main.ts';
import { ClaudeStart } from './claude-start/claudeStart.main.ts';
import { SlashCommandReplies } from './slashCommandReplies.main.ts';

// Runs in the main process (see the top of main.ts): finds out which slash commands a
// chat's claude would have, for the text box's menu, before the chat's own claude has
// started, from a claude started for it as the chat's would be (see
// ClaudeStart.startForCommands), on the local machine or on the session's host. It asks
// that claude initialize, which it answers at once, without calling the model, with every
// command it has, then lets it end.
export class SlashCommandLookup {
  // The ID of the initialize request.
  private static readonly ID = 'slash-commands';

  // How long it waits for claude to answer: at once, once it has started, which can take
  // a few seconds, more on a host.
  private static readonly ANSWER_MS = 30_000;

  private readonly cli: ClaudeCli;
  // What claude prints on stdout: stream-json, with the fields StreamMessage names.
  private readonly printed = new JsonLines<StreamMessage>();
  private readonly outcome = Promise.withResolvers<SlashCommand[] | undefined>();
  private settled = false;
  private readonly timer: NodeJS.Timeout;

  private constructor(purpose: string, cwd: string | undefined, host: HostConnection | undefined, skillsFolder: string) {
    this.cli = ClaudeStart.startForCommands(purpose, cwd, host, skillsFolder);
    this.timer = setTimeout(() => this.settle(undefined), SlashCommandLookup.ANSWER_MS);
    this.cli.on('stdout', (chunk) => {
      for (const message of this.printed.read(chunk)) this.read(message);
    });
    this.cli.on('error', () => this.settle(undefined));
    this.cli.on('close', () => this.settle(undefined));
    this.cli.write(ControlRequests.line(SlashCommandLookup.ID, { subtype: 'initialize' }));
  }

  // The slash commands a claude would have, started for purpose (such as commands3, for
  // the chat of the tab with the ID 3), working in the folder cwd, on the host the
  // connection host reaches when the session is on one, with the skills installed in its
  // session linked into skillsFolder; undefined when claude couldn't say, as when it isn't
  // installed or the host can't be reached in time.
  static list(purpose: string, cwd: string | undefined, host: HostConnection | undefined, skillsFolder: string) {
    return new SlashCommandLookup(purpose, cwd, host, skillsFolder).outcome.promise;
  }

  // Takes in a message claude printed (message): its answer to initialize settles the list.
  private read(message: StreamMessage) {
    if (message.type !== 'control_response' || message.response?.request_id !== SlashCommandLookup.ID) return;
    this.settle(SlashCommandReplies.commandsOf(message.response.response?.commands));
  }

  // Resolves with the commands (commands), or undefined when claude couldn't say, once,
  // and lets claude end, as closing its stdin does.
  private settle(commands: SlashCommand[] | undefined) {
    if (this.settled) return;
    this.settled = true;
    clearTimeout(this.timer);
    this.cli.end();
    this.outcome.resolve(commands);
  }
}

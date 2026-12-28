// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: tells the page what a chat's claude works with (see TabClaude in
// tabClaude.main.ts), for the pickers under the text box to show it as it is: the model and
// effort level that claude says it works with when it's asked (see report), and while a turn
// runs, the model that writes Claude's answer, when that's another. Asked then, claude may
// still say the first, but what it prints of the turn names the other (see read):
// - each turn starts with the model it runs on, which is another for a skill or a command
//   that names one of its own;
// - claude says so at once when it falls back to another model, as when the one it works with
//   is overloaded, or refuses the message;
// - each of Claude's messages names the model that wrote it, which is another once Claude has
//   entered Plan mode where claude plans with another, as it does with Sonnet for haiku.
// None of it names an effort level, so one that a skill sets for its own turn doesn't show.
import type { SettingsInUse } from '../../../../../lib/bridge.ts';
import type { StreamMessage } from '../../../../../lib/claude-client/interfaces/StreamMessage.main.ts';
import { ModelReplies } from '../../model-settings/modelReplies.main.ts';
import { ModelName } from '../../modelName.main.ts';
import type { SettingsSwitcher } from './settingsSwitcher.main.ts';

export class SettingsReporter {
  private readonly settings: SettingsSwitcher;
  private readonly tell: (inUse?: SettingsInUse) => void;
  // What claude last said it works with, until it ends.
  private said?: SettingsInUse;
  // The name of the model that writes Claude's answer, as claude last named it in the turn
  // under way.
  private writer?: string;
  private ended = false;

  // For the claude that settings switches and asks what it works with. tell tells the page
  // that, or, called with nothing, that claude has ended.
  constructor(settings: SettingsSwitcher, tell: (inUse?: SettingsInUse) => void) {
    this.settings = settings;
    this.tell = tell;
  }

  // What claude works with now, as the page was last told, for a chat that starts over, but
  // not that one of claude's own commands has switched it, which the text box has taken by
  // then; undefined until claude has said, and once it has ended.
  inUse() {
    return this.said && this.withWriter(this.said);
  }

  // Has claude say the model and effort level it works with, with the pick it works with,
  // which may be what a command it ran switched it to, such as /effort max (see
  // SettingsSwitcher.inUse), and tells the page, unless claude has ended by then.
  async report() {
    const inUse = await this.settings.inUse();
    if (!inUse || this.ended) return;
    this.said = { settings: inUse.settings, pick: inUse.pick };
    this.tell(this.withWriter(inUse));
  }

  // Takes in what claude has printed (message) for the model that writes Claude's answer, and
  // tells the page when that has changed. The end of a turn is followed by a report, which
  // tells the page then.
  read(message: StreamMessage) {
    if (message.type === 'result') {
      this.writer = undefined;
      return;
    }
    const writer = this.writerIn(message);
    if (writer === undefined) return;
    const before = this.inUse()?.writer;
    this.writer = writer;
    const inUse = this.inUse();
    if (inUse && inUse.writer !== before) this.tell(inUse);
  }

  // claude ends, or has ended: the chat's next message starts another, which may work with
  // others, so the page no longer goes by what this one worked with.
  end() {
    if (this.ended) return;
    this.ended = true;
    this.said = undefined;
    this.tell();
  }

  // What claude works with (inUse), with the model that writes Claude's answer when that's
  // another.
  private withWriter(inUse: SettingsInUse): SettingsInUse {
    return this.writer === undefined || this.writer === inUse.settings.model ? inUse : { ...inUse, writer: this.writer };
  }

  // The name of the model that writes Claude's answer from message on, or undefined when it
  // names none. One of Claude's messages names it as the API does, so where claude has another
  // name for its models, such as a gateway's, that isn't one to compare with, and only what
  // claude says of the turn itself counts.
  private writerIn(message: StreamMessage) {
    const turnModel = ModelReplies.turnModelOf(message);
    if (turnModel !== undefined) return turnModel;
    return ModelName.isName(this.writer ?? this.said?.settings.model ?? '') ? ModelReplies.writerOf(message) : undefined;
  }
}

// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: tells the page what a chat's claude works with (see TabClaude in
// tabClaude.main.ts), the model and effort level that claude says when it's asked, for the
// pickers under the text box to show them as they are.
import type { SettingsInUse } from '../../../../../lib/bridge.ts';
import type { SettingsSwitcher } from './settingsSwitcher.main.ts';

export class SettingsReporter {
  private readonly settings: SettingsSwitcher;
  private readonly tell: (inUse?: SettingsInUse) => void;
  // What claude last said it works with, until it ends.
  private said?: SettingsInUse;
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
    return this.said;
  }

  // Has claude say the model and effort level it works with, with the pick it works with,
  // which may be what a command it ran switched it to, such as /effort max (see
  // SettingsSwitcher.inUse), and tells the page, unless claude has ended by then.
  async report() {
    const inUse = await this.settings.inUse();
    if (!inUse || this.ended) return;
    this.said = { settings: inUse.settings, pick: inUse.pick };
    this.tell(inUse);
  }

  // claude ends, or has ended: the chat's next message starts another, which may work with
  // others, so the page no longer goes by what this one worked with.
  end() {
    if (this.ended) return;
    this.ended = true;
    this.said = undefined;
    this.tell();
  }
}

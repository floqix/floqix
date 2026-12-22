// Runs in the main process (see the top of main.ts): the model and effort level claude
// works with, which the page asks for through window.claude.settings (see preload.ts).
// ModelLabel shares them with every chat's text box and shows them. Each run says them
// too (see TabClaude in lib/tab-claude/tabClaude.main.ts). The class is named
// ModelSettings, as ClaudeSettings is the type of what it gives (see src/lib/bridge.ts).
import type { ClaudeSettings } from '../../lib/bridge.ts';
import { Bridge } from '../../lib/bridge/bridge.main.ts';
import { ModelName } from './modelName.main.ts';
import { ControlRequests } from './lib/controlRequests.main.ts';
import { OneOffClaude } from './lib/oneOffClaude.main.ts';
import type { SettingsReply } from './lib/interfaces/SettingsReply.main.ts';

export class ModelSettings {
  // Asks claude, on its stdin, for the model and effort level it works with, as Claude
  // Code settles them from its settings and the environment. claude answers at once, with
  // no call to the model, in a control_response line with this request_id.
  static readonly ID = 'settings';
  private static readonly GET_SETTINGS = { subtype: 'get_settings' };
  static readonly REQUEST = ControlRequests.line(ModelSettings.ID, ModelSettings.GET_SETTINGS);

  // How long ask waits for claude to say: it says at once, once it has started, which can
  // take a few seconds.
  private static readonly ANSWER_MS = 30_000;

  // Answers the page from the moment main.ts imports this file.
  static {
    Bridge.handle('claude:settings', () => ModelSettings.ask());
  }

  // The model and effort level from claude's answer to REQUEST (reply): { model, effort },
  // the model by its name (see ModelName.of) and the effort as claude names it ('low',
  // 'medium', 'high', 'xhigh' or 'max'), or null when the model has no effort levels.
  // Undefined when the answer doesn't name a model.
  static of(reply: SettingsReply | undefined): ClaudeSettings | undefined {
    const applied = reply?.applied;
    if (typeof applied?.model !== 'string') return undefined;
    return { model: ModelName.of(applied.model), effort: applied.effort ?? null };
  }

  // The model and effort level claude works with (see of), from a claude given no prompt,
  // so nothing goes to the model (see OneOffClaude); undefined when it doesn't say within
  // ANSWER_MS. The page asks once, to show them before the first message (each run also
  // says; see TabClaude in lib/tab-claude/tabClaude.main.ts).
  private static async ask() {
    const asked = await OneOffClaude.ask({
      args: ['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose'],
      cwd: undefined,
      id: ModelSettings.ID,
      request: ModelSettings.GET_SETTINGS,
      ms: ModelSettings.ANSWER_MS,
    });
    return asked.kind === 'answered' ? ModelSettings.of(asked.response.response) : undefined;
  }
}

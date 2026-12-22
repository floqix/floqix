// Runs in the main process (see the top of main.ts): the model and effort level claude
// works with, and the models it offers, which the page asks for through
// window.claude.settings (see preload.ts) for the pickers under the text box (see
// ModelPicker and EffortPicker). Each run of a chat that has picked neither says the
// model and effort level again (see TabClaude in lib/tab-claude/tabClaude.main.ts). The
// class is named ModelSettings, as ClaudeSettings is the type of what it gives (see
// src/lib/bridge.ts).
import type { ModelOptions } from '../../lib/bridge.ts';
import { Bridge } from '../../lib/bridge/bridge.main.ts';
import { ControlRequests } from './lib/controlRequests.main.ts';
import { ModelReplies } from './lib/modelReplies.main.ts';
import { OneOffClaude } from './lib/oneOffClaude.main.ts';

export class ModelSettings {
  // Asks claude, on its stdin, for the model and effort level it works with, as Claude
  // Code settles them from its settings and the environment. claude answers at once, with
  // no call to the model, in a control_response line with this request_id (see
  // ModelReplies.settingsOf).
  static readonly ID = 'settings';
  static readonly GET_SETTINGS = { subtype: 'get_settings' };
  static readonly REQUEST = ControlRequests.line(ModelSettings.ID, ModelSettings.GET_SETTINGS);

  // Asks claude what an app asks it as it starts, which says, among the rest, the models
  // claude offers, as the Claude Code extension for VS Code lists them (see
  // ModelReplies.choicesOf). claude answers at once, with no call to the model.
  private static readonly MODELS_ID = 'models';
  private static readonly INITIALIZE = { subtype: 'initialize' };

  // How long ask waits for claude to say: it says at once, once it has started, which can
  // take a few seconds.
  private static readonly ANSWER_MS = 30_000;

  // Answers the page from the moment main.ts imports this file.
  static {
    Bridge.handle('claude:settings', () => ModelSettings.ask());
  }

  // The model and effort level Claude Code's settings give, and the models claude offers,
  // from a claude given no prompt, so nothing goes to the model (see OneOffClaude), which
  // is asked both at once; undefined when it doesn't say within ANSWER_MS. The page asks
  // once, to show them before the first message (each run of a chat that has picked
  // neither a model nor an effort level also says; see TabClaude in
  // lib/tab-claude/tabClaude.main.ts).
  private static async ask(): Promise<ModelOptions | undefined> {
    const asked = await OneOffClaude.askEach({
      args: ['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose'],
      cwd: undefined,
      requests: [
        { id: ModelSettings.MODELS_ID, request: ModelSettings.INITIALIZE },
        { id: ModelSettings.ID, request: ModelSettings.GET_SETTINGS },
      ],
      ms: ModelSettings.ANSWER_MS,
    });
    if (asked.kind !== 'answered') return undefined;
    const [models, settings] = asked.responses;
    const applied = ModelReplies.settingsOf(settings.response);
    return applied && { settings: applied, choices: ModelReplies.choicesOf(models.response) };
  }
}

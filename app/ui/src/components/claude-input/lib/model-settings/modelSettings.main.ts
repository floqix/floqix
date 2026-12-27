// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the model and effort level claude works with, and the models it offers, for the
// pickers under the text box (see ModelPicker and EffortPicker). The class is named
// ModelSettings, as ClaudeSettings is the type of what it gives (see src/lib/bridge.ts).
import type { ClaudeSettings, ModelOptions } from '../../../../lib/bridge.ts';
import { ChildProcessClaudeCli } from '../../../../lib/claude-cli/childProcessClaudeCli.main.ts';
import { ClaudeClient } from '../../../../lib/claude-client/claudeClient.main.ts';
import type { SettingsReportingClaude } from '../../../../lib/claude-client/interfaces/SettingsReportingClaude.main.ts';
import { OneOffClaude } from '../../../../lib/oneOffClaude.main.ts';
import { ModelReplies } from './modelReplies.main.ts';

export class ModelSettings {
  // The model and effort level that claude works with now, as it says when asked, or
  // undefined when it doesn't name a model.
  static async inUse(claude: SettingsReportingClaude): Promise<ClaudeSettings | undefined> {
    return ModelReplies.settingsOf(await claude.settings());
  }

  // The name of the model that a chat works with when it has picked none, as claude's
  // setModel takes it: the one Claude Code's settings name, which claude says when asked, or
  // else claude's own default.
  static async unpickedModel(claude: SettingsReportingClaude) {
    return ModelReplies.settingsModelOf(await claude.settings()) ?? 'default';
  }

  // The model and effort level Claude Code's settings give, and the models claude offers, as
  // the Claude Code extension for VS Code lists them, from a claude given no prompt, so nothing
  // goes to the model; undefined when it doesn't say in time.
  static async options(): Promise<ModelOptions | undefined> {
    const { answer, problem } = await OneOffClaude.ask(new ChildProcessClaudeCli(ClaudeClient.ARGS), (claude) => Promise.all([claude.initializationResult(), claude.settings()]));
    if (problem) return undefined;
    const [start, settings] = answer;
    const applied = ModelReplies.settingsOf(settings);
    return applied && { settings: applied, choices: ModelReplies.choicesOf(start) };
  }
}

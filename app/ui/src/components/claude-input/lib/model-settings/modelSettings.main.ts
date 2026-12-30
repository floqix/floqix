// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the model and effort level claude works with, and the models it offers, for the
// pickers under the text box (see ModelPicker and EffortPicker). It asks a claude started only
// to say, where a chat's claude works, so with the settings and in the environment that one
// has, on a host as on the local machine, and gives it no prompt, so nothing goes to the
// model. The class is named ModelSettings, as ClaudeSettings is the type of what it gives (see
// src/lib/bridge.ts).
import type { ModelOptionsAnswer } from '../../../../lib/bridge.ts';
import type { ClaudeCli } from '../../../../lib/claude-cli/claudeCli.main.ts';
import type { ClaudeClient } from '../../../../lib/claude-client/claudeClient.main.ts';
import { OneOffClaude } from '../../../../lib/oneOffClaude.main.ts';
import { PickedEffort } from '../pickedEffort.main.ts';
import { ModelReplies } from './modelReplies.main.ts';

export class ModelSettings {
  // The model and effort level that the claude which cli runs works with, whether another level
  // can be picked, and the models it offers, as the Claude Code extension for VS Code lists
  // them. No options when it doesn't say in time.
  static async options(cli: ClaudeCli): Promise<ModelOptionsAnswer> {
    const { answer, problem } = await OneOffClaude.ask(cli, async (claude) => {
      const [start, reply] = await Promise.all([claude.initializationResult(), claude.settings()]);
      const settings = ModelReplies.settingsOf(reply);
      if (!settings) return undefined;
      return { settings, effortLocked: await ModelSettings.isEffortLocked(claude, settings.effort), choices: ModelReplies.choicesOf(start) };
    });
    return answer && !problem ? { options: answer } : {};
  }

  // The model that the claude which cli runs works with, by its ID, and its effort level, each
  // left out when it doesn't say in time.
  static async applied(cli: ClaudeCli) {
    const { answer } = await OneOffClaude.ask(cli, (claude) => claude.settings());
    return ModelReplies.appliedOf(answer);
  }

  // Whether the effort level that claude works at (effort, left out for a model without any)
  // stays the same whichever is picked, as it does while an organization's managed settings lock
  // it. claude doesn't say so when it's asked for its settings, so it's switched to another
  // level, as for one that's picked (see PickedEffort), which holds for this claude alone.
  private static async isEffortLocked(claude: ClaudeClient, effort?: string) {
    if (effort === undefined) return false;
    const problem = await claude.applyFlagSettings(PickedEffort.switchSettings(effort === 'low' ? 'high' : 'low'));
    const applied = ModelReplies.appliedOf(await claude.settings());
    return !problem && applied.effort === effort;
  }
}

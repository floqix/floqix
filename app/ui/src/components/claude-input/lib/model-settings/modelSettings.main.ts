// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the model and effort level claude works with, and the models it offers, for the
// pickers under the text box (see ModelPicker and EffortPicker). The class is named
// ModelSettings, as ClaudeSettings is the type of what it gives (see src/lib/bridge.ts).
import type { ModelOptionsAnswer } from '../../../../lib/bridge.ts';
import type { ClaudeCli } from '../../../../lib/claude-cli/claudeCli.main.ts';
import type { SettingsReportingClaude } from '../interfaces/SettingsReportingClaude.main.ts';
import { OneOffClaude } from '../../../../lib/oneOffClaude.main.ts';
import { ModelReplies } from './modelReplies.main.ts';

export class ModelSettings {
  // The environment a claude starts in, as far as the app can tell, for whether
  // CLAUDE_CODE_EFFORT_LEVEL sets its effort level there (see ModelReplies.settingsOf): on
  // the local machine, the app's own, which the host server there hands on to claude; on a
  // host (onHost), none, as the app can't see the environment of the host server there, only
  // what Claude Code's settings there set, which claude says.
  static environmentOf(onHost: boolean): NodeJS.ProcessEnv {
    return onHost ? {} : process.env;
  }

  // The name of the model that a chat works with when it has picked none, as claude's
  // setModel takes it: the one Claude Code's settings name, which claude says when asked, or
  // else claude's own default.
  static async unpickedModel(claude: SettingsReportingClaude) {
    return ModelReplies.settingsModelOf(await claude.settings()) ?? 'default';
  }

  // The model and effort level Claude Code's settings give, and the models claude offers, as
  // the Claude Code extension for VS Code lists them, from the claude that cli runs, which
  // was started where a chat's claude would work, only to say, and is given no prompt, so
  // nothing goes to the model; env is the environment it runs in, as far as the app can
  // tell (see environmentOf). No options when it doesn't say in time.
  static async options(cli: ClaudeCli, env: NodeJS.ProcessEnv): Promise<ModelOptionsAnswer> {
    const { answer, problem } = await OneOffClaude.ask(cli, (claude) => Promise.all([claude.initializationResult(), claude.settings()]));
    if (problem) return {};
    const [start, settings] = answer;
    const applied = ModelReplies.settingsOf(settings, env);
    return applied ? { options: { settings: applied, choices: ModelReplies.choicesOf(start) } } : {};
  }
}

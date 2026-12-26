// Runs in the main process (see the top of main.ts): the model and effort level claude
// works with, and the models it offers, which the page asks for through
// window.claude.settings (see preload.ts) for the pickers under the text box (see
// ModelPicker and EffortPicker). Each run of a chat that has picked neither says the
// model and effort level again (see TabClaude in lib/tab-claude/tabClaude.main.ts). The
// class is named ModelSettings, as ClaudeSettings is the type of what it gives (see
// src/lib/bridge.ts).
import type { ModelOptions } from '../../../lib/bridge.ts';
import { Bridge } from '../../../lib/bridge/bridge.main.ts';
import { ChildProcessClaudeCli } from '../../../lib/claude-cli/childProcessClaudeCli.main.ts';
import { ClaudeClient } from '../../../lib/claude-client/claudeClient.main.ts';
import { OneOffClaude } from '../../../lib/oneOffClaude.main.ts';
import { ModelReplies } from './modelReplies.main.ts';

export class ModelSettings {
  // Answers the page from the moment main.ts imports this file.
  static {
    Bridge.handle('claude:settings', () => ModelSettings.ask());
  }

  // The model and effort level Claude Code's settings give, and the models claude offers, as
  // the Claude Code extension for VS Code lists them, from a claude given no prompt, so nothing
  // goes to the model; undefined when it doesn't say in time. The page asks once, to show them
  // before the first message (each run of a chat that has picked neither a model nor an effort
  // level also says; see TabClaude in lib/tab-claude/tabClaude.main.ts).
  private static async ask(): Promise<ModelOptions | undefined> {
    const { answer, problem } = await OneOffClaude.ask(new ChildProcessClaudeCli(ClaudeClient.ARGS), (claude) => Promise.all([claude.initializationResult(), claude.settings()]));
    if (problem) return undefined;
    const [start, settings] = answer;
    const applied = ModelReplies.settingsOf(settings);
    return applied && { settings: applied, choices: ModelReplies.choicesOf(start) };
  }
}

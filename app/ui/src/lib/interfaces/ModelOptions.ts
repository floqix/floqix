import type { ClaudeSettings } from './ClaudeSettings.ts';
import type { ModelChoice } from './ModelChoice.ts';

// What claude says before a chat's first message (see ModelSettings.options in
// modelSettings.main.ts): the model and effort level Claude Code's settings give
// (settings), and the models it offers to pick from (choices).
export interface ModelOptions {
  settings: ClaudeSettings;
  choices: ModelChoice[];
}

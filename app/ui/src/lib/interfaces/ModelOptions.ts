import type { ClaudeSettings } from './ClaudeSettings.ts';
import type { ModelChoice } from './ModelChoice.ts';

// What claude says before a chat's first message (see ModelSettings.options in
// modelSettings.main.ts): the model and effort level that Claude Code's settings give, or the
// environment claude runs in (settings); whether the level stays that whichever is picked, as
// while an organization's managed settings lock it (effortLocked); and the models claude offers
// to pick from (choices).
export interface ModelOptions {
  settings: ClaudeSettings;
  effortLocked: boolean;
  choices: ModelChoice[];
}

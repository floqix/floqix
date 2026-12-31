import type { ClaudeSettings, ModelChoice, SettingsInUse } from '../../../../../../lib/bridge.ts';

// What claude has said that a chat's pickers go by (see ChatModels), each left out until it has:
// of the place where the chat's claude works, the models it offers there (choices), the model
// and effort level that Claude Code's settings give (defaults), the level that the model picked
// works at with none picked (unpickedEffort), and whether the level stays the same whichever is
// picked (effortLocked; see ModelOptions); and what the chat's claude last said it works with
// (inUse).
export interface ChatModelsOptions {
  choices?: ModelChoice[];
  defaults?: ClaudeSettings;
  unpickedEffort?: string;
  effortLocked?: boolean;
  inUse?: SettingsInUse;
}

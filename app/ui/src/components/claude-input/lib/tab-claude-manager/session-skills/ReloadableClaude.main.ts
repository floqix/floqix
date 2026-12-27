// What SessionSkills has a claude that runs do as it takes the skills' links again:
// ClaudeClient's methods for changing its settings and loading its skills again.
import type { ClaudeClient } from '../../../../../lib/claude-client/claudeClient.main.ts';

export interface ReloadableClaude {
  applyFlagSettings(settings: object): ReturnType<ClaudeClient['applyFlagSettings']>;
  reloadSkills(): ReturnType<ClaudeClient['reloadSkills']>;
}

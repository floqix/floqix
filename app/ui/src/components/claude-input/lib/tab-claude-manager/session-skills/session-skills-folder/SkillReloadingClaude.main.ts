import type { ClaudeClient } from '../../../../../../lib/claude-client/claudeClient.main.ts';

// A claude that can have its settings changed as it runs and load its skills again (see
// ClaudeClient): what having it take a chat's skills as they are now needs of it (see
// SessionSkillsFolder.reloadIn).
export interface SkillReloadingClaude {
  // Changes settings while claude runs, as its --settings flag gives them, and resolves
  // with why it couldn't, if it couldn't.
  applyFlagSettings(settings: object): ReturnType<ClaudeClient['applyFlagSettings']>;

  // Has claude load its skills again, and resolves with those that loaded, or with
  // undefined when it couldn't.
  reloadSkills(): ReturnType<ClaudeClient['reloadSkills']>;
}

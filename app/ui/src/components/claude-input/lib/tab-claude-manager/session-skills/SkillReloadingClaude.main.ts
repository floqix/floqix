import type { SkillsReply } from '../../../../../lib/claude-client/interfaces/SkillsReply.main.ts';

// A claude that can have its settings changed as it runs and load its skills again (see
// ClaudeClient): what having it take a chat's skills as they are now needs of it (see
// SessionSkills.reload).
export interface SkillReloadingClaude {
  // Changes settings while claude runs, as its --settings flag gives them, and resolves
  // with why it couldn't, if it couldn't.
  applyFlagSettings(settings: object): Promise<string | undefined>;

  // Has claude load its skills again, and resolves with those that loaded, or with
  // undefined when it couldn't.
  reloadSkills(): Promise<SkillsReply | undefined>;
}

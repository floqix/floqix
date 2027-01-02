import type { AppFolders } from '../../../../e2e/lib/app-folders/appFolders.ts';
import { StagedSkill } from './stagedSkill.ts';

// The one plugin of the mock claude's that the app copies to projects, once it's where Claude Code
// would install it (see mockClaudePlugins.main.ts in app/ui/src/lib/customizations/claude-plugins/).
export class ChangelogPlugin {
  private static readonly SKILLS = ['home', '.claude', 'plugins', 'cache', 'acme-tools', 'changelog', '0.4.0', 'skills'];

  // Installs it in the home folder of folders, with its skill.
  static install(folders: AppFolders) {
    new StagedSkill('changelog', 'Keeps the changelog up to date.').write(folders, ChangelogPlugin.SKILLS, 'Add a line for each commit.');
  }
}

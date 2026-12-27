import { ClaudeCodeStage } from './claudeCodeStage.ts';
import { InstallerStage } from './installerStage.ts';
import type { InstallStage } from './installStage.ts';
import { SetUpStage } from './setUpStage.ts';

// Every stage of Claude Code's installer (see InstallStage), in the order it goes through them,
// and the stage that a name for one (text) is.
export class InstallStages {
  static readonly INSTALLER = new InstallerStage();
  static readonly CLAUDE_CODE = new ClaudeCodeStage();
  static readonly SET_UP = new SetUpStage();
  static readonly ALL: readonly InstallStage[] = [InstallStages.INSTALLER, InstallStages.CLAUDE_CODE, InstallStages.SET_UP];

  // The stage whose name is text, or the first for one this app doesn't know, as the installer
  // starts there.
  static of(text: string) {
    return InstallStages.ALL.find((stage) => stage.text === text) ?? InstallStages.INSTALLER;
  }
}

// Gives the host server Claude Code's installer, as ClaudeInstaller, so that nothing else knows
// which it is: Anthropic's own. A test that runs a server itself gives that a mock, and none of
// the whole program installs Claude Code.
import type { ClaudeInstaller } from './claudeInstaller.ts';
import { RealClaudeInstaller } from './realClaudeInstaller.ts';

export class ClaudeInstallerProvider {
  static get(): ClaudeInstaller {
    return new RealClaudeInstaller();
  }
}

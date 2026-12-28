import { InstallStage } from './installStage.ts';

// Downloading Anthropic's installer (see InstallStage).
export class InstallerStage extends InstallStage {
  readonly text = 'installer';
  readonly pending = "Download Anthropic's installer";
  readonly running = "Downloading Anthropic's installer";
  readonly done = "Downloaded Anthropic's installer";
  override readonly command = 'curl -fsSL https://claude.ai/install.sh';
}

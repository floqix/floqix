// A stage of Claude Code's installer on a host, as what it prints says (see ClaudeInstaller in
// claudeInstaller.main.ts), by its name (text): downloading Anthropic's installer
// (InstallerStage, 'installer'); downloading Claude Code and verifying its checksum
// (ClaudeCodeStage, 'claude-code'); and setting up the claude command, with claude install
// (SetUpStage, 'set-up'). InstallStages has them all, in order, and turns the name into its
// stage. Each has its line before it starts (pending), while it runs (running) and once it's
// done (done), and the command it runs, where it runs one of its own (command).
export abstract class InstallStage {
  abstract readonly text: string;
  abstract readonly pending: string;
  abstract readonly running: string;
  abstract readonly done: string;
  readonly command?: string;
}

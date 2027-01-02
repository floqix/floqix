// How a mock of Claude Code's installer goes (see MockClaudeInstaller): what it prints, and
// the code it exits with.
export interface InstallerOutcome {
  stdout: string;
  stderr: string;
  code: number;
}

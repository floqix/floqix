// A process that a mock host server runs for the app (see MockHostServer): a claude
// (MockHostClaude), or Claude Code's installer (MockClaudeInstaller), either of which the app
// can end, as it has the host server's kill do.
export interface MockHostProcess {
  kill(): void;
}

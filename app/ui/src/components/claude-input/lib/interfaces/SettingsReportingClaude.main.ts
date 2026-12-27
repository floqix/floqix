import type { ClaudeClient } from '../../../../lib/claude-client/claudeClient.main.ts';

// A claude that says, when asked, the settings it works with (see ClaudeClient): what
// reading the model and effort level it works with needs of it (see ModelSettings).
export interface SettingsReportingClaude {
  // The settings claude works with, or undefined when it couldn't say.
  settings(): ReturnType<ClaudeClient['settings']>;
}

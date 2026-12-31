// Claude Code's settings, as read from their file (see ClaudeSettingsFile): a JSON object,
// each setting by its name, whose keys are all kept, as Floqix changes only some of them.
export interface ClaudeCodeSettings {
  [name: string]: unknown;
}

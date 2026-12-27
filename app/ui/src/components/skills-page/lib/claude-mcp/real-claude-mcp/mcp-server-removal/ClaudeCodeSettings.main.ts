// Claude Code's own settings, as read from its settings file (see ClaudeSettingsFile): a
// JSON object, each setting's value by its name, unknown until the code that reads it has
// checked what it is. Every setting is kept, as the file is written back whole.
export interface ClaudeCodeSettings {
  [name: string]: unknown;
}

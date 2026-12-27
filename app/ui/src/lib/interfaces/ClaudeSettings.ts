// The model claude works with, by its name ("Opus 5.5"), and its effort level as claude
// names it ('low', 'medium', 'high', 'xhigh' or 'max'), or null when the model has none;
// and whether the CLAUDE_CODE_EFFORT_LEVEL environment variable sets the level, in
// Claude Code's settings or the app's environment, which outranks any level picked
// (effortPinned; see ModelReplies.settingsOf in modelReplies.main.ts).
export interface ClaudeSettings {
  model: string;
  effort: string | null;
  effortPinned: boolean;
}

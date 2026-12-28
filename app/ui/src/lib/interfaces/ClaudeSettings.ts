// The model claude works with, by its name ("Opus 5.5"), and its effort level as claude
// names it ('low', 'medium', 'high', 'xhigh' or 'max'), or left out when the model has none;
// and whether the CLAUDE_CODE_EFFORT_LEVEL environment variable sets the level, which outranks
// any level picked (effortPinned): in Claude Code's settings, or, as only a claude started to
// say can tell, in the environment claude runs in (see ModelSettings in
// modelSettings.main.ts).
export interface ClaudeSettings {
  model: string;
  effort?: string;
  effortPinned: boolean;
}

// The model claude works with, by its name ("Opus 5.5"), and its effort level as claude
// names it ('low', 'medium', 'high', 'xhigh' or 'max'), or left out when the model has none.
export interface ClaudeSettings {
  model: string;
  effort?: string;
}

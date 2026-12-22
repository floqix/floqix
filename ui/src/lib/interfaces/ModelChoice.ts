// A model claude offers, as its answer to the initialize request lists it (see
// ModelSettings.choicesOf in modelSettings.main.ts): the name claude's --model takes
// (value), such as 'sonnet' or 'claude-opus-4-8', 'default' being Claude Code's own
// choice for your account; its name for people (name), such as "Sonnet 5.5"; the name of
// the model it runs (runs), such as "Sonnet 5.5", which for an alias moves on as Claude
// Code does; what it's for (description); the effort levels it has, low to high, by the
// names claude's --effort takes (levels), none for a model without them; and whether it's
// one of the older models, which the model menu folds away (older).
export interface ModelChoice {
  value: string;
  name: string;
  runs: string;
  description: string;
  levels: string[];
  older: boolean;
}

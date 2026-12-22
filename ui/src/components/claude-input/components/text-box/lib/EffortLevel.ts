// An effort level as the effort picker offers it (see EffortLevels): the name claude's
// --effort takes (value), its name as Claude Code's own UI gives it (name), and what it's
// for (description).
export interface EffortLevel {
  value: string;
  name: string;
  description: string;
}

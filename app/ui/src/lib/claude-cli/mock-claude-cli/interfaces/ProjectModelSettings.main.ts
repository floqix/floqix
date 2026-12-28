// What the settings of the project that a mock claude works in say of the model to work with,
// by the name claude's --model takes, and of the effort level: the one to work at until
// another is picked (effortLevel), and the one that CLAUDE_CODE_EFFORT_LEVEL sets, which
// outranks any that's picked (pinnedEffort). Each is left out when they say nothing of it.
export interface ProjectModelSettings {
  model?: string;
  effortLevel?: string;
  pinnedEffort?: string;
}

// What the settings of the project that a mock claude works in say of the model to work with,
// by the name claude's --model takes, and of the effort level: the one to work at until
// another is picked (effortLevel); the one that CLAUDE_CODE_EFFORT_LEVEL sets, which outranks
// any that's picked until the variable is emptied (effortVariable); and the one that nothing
// changes (lockedEffortLevel), which real claude takes only from an organization's managed
// settings. Each is left out when they say nothing of it.
export interface ProjectModelSettings {
  model?: string;
  effortLevel?: string;
  effortVariable?: string;
  lockedEffortLevel?: string;
}

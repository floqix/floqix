// What the settings of the project that a mock claude works in say of the model to work with,
// by the name claude's --model takes, and of the effort level (effortLevel), each left out
// when they say nothing of it.
export interface ProjectModelSettings {
  model?: string;
  effortLevel?: string;
}

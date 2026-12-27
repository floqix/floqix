import type { ModelUsage } from './ModelUsage.main.ts';

// What a turn used of each model it ran on, as claude's result has it (modelUsage): by the
// model's ID (see ModelUsage).
export interface ModelUsages {
  [model: string]: ModelUsage;
}

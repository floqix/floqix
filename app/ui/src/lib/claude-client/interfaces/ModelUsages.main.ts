import type { ModelUsage } from './ModelUsage.main.ts';

// What a turn used of each model, by the model's ID, as claude's result has it (modelUsage).
export interface ModelUsages {
  [model: string]: ModelUsage;
}

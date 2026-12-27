import type { ModelOptions } from './ModelOptions.ts';

// What claude answers when asked what its settings give and which models it offers (see
// ModelOptions): options, or nothing when it doesn't say.
export interface ModelOptionsAnswer {
  options?: ModelOptions;
}

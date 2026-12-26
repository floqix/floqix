import type { ProcessState } from './ProcessState.ts';

// A process as start answers it: where it has got to, and links when each link it opens
// comes to the app as an event, as the app asked. A server from before that could leaves
// it out, which tells the app that no link will come.
export interface StartedProcess extends ProcessState {
  links?: true;
}

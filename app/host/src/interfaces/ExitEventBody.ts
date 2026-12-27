import type { Exit } from './Exit.ts';

// That a process ended, and how (see Exit), which is always its last event. One kind of what a
// process did (see ProcessEventBody in protocol.ts).
export interface ExitEventBody extends Exit {
  type: 'exit';
}

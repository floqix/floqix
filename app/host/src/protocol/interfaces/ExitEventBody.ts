import type { Exit } from './Exit.ts';
import type { ProcessEventBody } from './ProcessEventBody.ts';

// That a process ended (type exit), and how, which is always its last event.
export interface ExitEventBody extends ProcessEventBody, Exit {}

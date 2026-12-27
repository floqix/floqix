import type { ExitEventBody } from './ExitEventBody.ts';
import type { ProcessEventOrigin } from './ProcessEventOrigin.ts';

// A process's exit event as the server sends it: what the process did (see ExitEventBody),
// with which process it is and where the event comes among its events (see
// ProcessEventOrigin).
export interface ExitProcessEvent extends ExitEventBody, ProcessEventOrigin {}

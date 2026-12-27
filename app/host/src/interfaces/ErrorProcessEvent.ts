import type { ErrorEventBody } from './ErrorEventBody.ts';
import type { ProcessEventOrigin } from './ProcessEventOrigin.ts';

// A process's error event as the server sends it: what the process did (see ErrorEventBody),
// with which process it is and where the event comes among its events (see
// ProcessEventOrigin).
export interface ErrorProcessEvent extends ErrorEventBody, ProcessEventOrigin {}

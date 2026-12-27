import type { OutputEventBody } from './OutputEventBody.ts';
import type { ProcessEventOrigin } from './ProcessEventOrigin.ts';

// A process's output event as the server sends it: what the process did (see OutputEventBody),
// with which process it is and where the event comes among its events (see
// ProcessEventOrigin).
export interface OutputProcessEvent extends OutputEventBody, ProcessEventOrigin {}

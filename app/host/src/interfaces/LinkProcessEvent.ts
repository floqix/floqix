import type { LinkEventBody } from './LinkEventBody.ts';
import type { ProcessEventOrigin } from './ProcessEventOrigin.ts';

// A process's link event as the server sends it: what the process did (see LinkEventBody),
// with which process it is and where the event comes among its events (see
// ProcessEventOrigin).
export interface LinkProcessEvent extends LinkEventBody, ProcessEventOrigin {}

import type { ProcessEventBody } from './ProcessEventBody.ts';

// What a process wrote to stdout or to stderr, by its type.
export interface OutputEventBody extends ProcessEventBody {
  data: string;
}

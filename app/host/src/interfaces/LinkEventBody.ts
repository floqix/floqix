import type { ProcessEventBody } from './ProcessEventBody.ts';

// A page that a process opened in a browser (type link), which the app asked to do for it (see
// start in Requests).
export interface LinkEventBody extends ProcessEventBody {
  url: string;
}

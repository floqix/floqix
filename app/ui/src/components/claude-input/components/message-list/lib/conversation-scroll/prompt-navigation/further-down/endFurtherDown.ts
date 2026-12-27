import { FurtherDown } from './furtherDown';

// Only the rest of the conversation is further down, to its end.
export class EndFurtherDown extends FurtherDown {
  readonly leadsOn = true;
  readonly nextLabel = 'Go to the end';
}

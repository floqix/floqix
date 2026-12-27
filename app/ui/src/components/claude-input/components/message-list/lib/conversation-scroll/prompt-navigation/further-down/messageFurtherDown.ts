import { FurtherDown } from './furtherDown';

// Another message you sent is further down.
export class MessageFurtherDown extends FurtherDown {
  readonly leadsOn = true;
  readonly nextLabel = 'Next message';
}

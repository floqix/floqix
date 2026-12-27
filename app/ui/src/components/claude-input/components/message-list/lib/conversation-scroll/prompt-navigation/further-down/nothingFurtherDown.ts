import { FurtherDown } from './furtherDown';

// Nothing is further down: the list is at the conversation's end. The next arrow is off,
// under the label it has between messages.
export class NothingFurtherDown extends FurtherDown {
  readonly leadsOn = false;
  readonly nextLabel = 'Next message';
}

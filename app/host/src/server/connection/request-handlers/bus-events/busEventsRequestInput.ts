// How many events to list at most, and the revision of the list the app has already, if it has
// one (see BusEventList).
import { RequestInput } from '../requestInput.ts';

export class BusEventsRequestInput extends RequestInput {
  readonly limit: number;
  readonly seen: string | undefined;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.limit = given.params.count('limit', 1);
    this.seen = given.params.textIfAny('seen');
  }
}

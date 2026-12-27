// The events, unless the app has that list already.
import type { BusEventList } from '../../../../interfaces/BusEventList.ts';
import type { Requests } from '../../../../interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class BusEventsRequestOutput extends RequestOutput {
  readonly result: Requests['busEvents']['result'];

  constructor(list: BusEventList | undefined) {
    super();
    this.result = list ? { list } : {};
  }
}

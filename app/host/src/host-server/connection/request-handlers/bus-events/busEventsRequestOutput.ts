// The events, unless the app has that list already.
import type { BusEventList } from '../../../../protocol/interfaces/BusEventList.ts';
import type { Requests } from '../../../../protocol/interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class BusEventsRequestOutput extends RequestOutput {
  readonly result: Requests['busEvents']['result'];

  constructor(list?: BusEventList) {
    super();
    this.result = list ? { list } : {};
  }
}

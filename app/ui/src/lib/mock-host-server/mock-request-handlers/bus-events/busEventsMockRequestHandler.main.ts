// Lists the events that the mock host's event bus has received (see MockBusEvents), unless the
// app has that list already.
import type { Requests } from '../../../../../../host/src/protocol/interfaces/Requests.ts';
import type { MockHost } from '../../../interfaces/MockHost.main.ts';
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockRequestInput } from '../mockRequestInput.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';
import { MockBusEvents } from './mockBusEvents.main.ts';

export class BusEventsMockRequestHandler extends MockRequestHandler {
  private readonly host: MockHost;

  constructor(host: MockHost) {
    super();
    this.host = host;
  }

  isMatch(given: MockRequestInput): given is MockRequestInput {
    return given.method === 'busEvents' && !this.host.old;
  }

  handle({ params }: MockRequestInput) {
    const list = MockBusEvents.list(params.limit);
    const result: Requests['busEvents']['result'] = list.revision === params.seen ? {} : { list };
    return new MockRequestOutput({ result });
  }
}

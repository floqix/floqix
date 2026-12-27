import type { DnsQuery } from '../dnsQuery.ts';
import { DnsAnswer } from './dnsAnswer.ts';

// What the real DNS says.
export class RealDnsAnswer extends DnsAnswer {
  give(_query: DnsQuery, _reply: (message: Buffer) => void, passOn: () => void) {
    passOn();
  }
}

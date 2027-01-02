import type { DnsQuery } from '../dns-query/dnsQuery.ts';
import { DnsAnswer } from './dnsAnswer.ts';

// The name is at address.
export class AddressAnswer extends DnsAnswer {
  private readonly address: string;

  constructor(address: string) {
    super();
    this.address = address;
  }

  give(query: DnsQuery, reply: (message: Buffer) => void) {
    reply(query.answerWith(this.address));
  }
}

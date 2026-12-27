import type { DnsQuery } from '../dnsQuery.ts';
import { DnsAnswer } from './dnsAnswer.ts';

// There's no such name.
export class UnknownNameAnswer extends DnsAnswer {
  give(query: DnsQuery, reply: (message: Buffer) => void) {
    reply(query.answerUnknown());
  }
}

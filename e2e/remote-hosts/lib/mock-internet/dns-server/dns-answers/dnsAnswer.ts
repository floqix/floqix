import type { DnsQuery } from '../dns-query/dnsQuery.ts';

// How the DNS server answers a query for a name (see DnsServer): with where the name is,
// that there's no such name, or with what the real DNS says.
export abstract class DnsAnswer {
  // Answers query: with reply, here, or with passOn, which leaves it to the real DNS.
  abstract give(query: DnsQuery, reply: (message: Buffer) => void, passOn: () => void): void;
}

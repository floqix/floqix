import { DnsLabels } from './dnsLabels.ts';

// A query that a host asks the mock DNS server, as RFC 1035 lays one out, and the answers it
// can get: the address of the name it asks for, or that there's no such name.
export class DnsQuery {
  // How long the header is, before the question: the query's ID, its flags and its counts.
  private static readonly HEADER = 12;
  // The type of a query for an IPv4 address (A).
  private static readonly IPV4 = 1;
  // The flags of an answer from a server that looks names up for whoever asks, and the codes
  // that say how the lookup went: well, or that there's no such name (NXDOMAIN).
  private static readonly ANSWERED = 0x8180;
  private static readonly NO_SUCH_NAME = 3;

  // The name asked for, in lower case, as names are the same in either.
  readonly name: string;
  // The whole query, as it came, for a real DNS server to answer.
  readonly message: Buffer;
  private readonly type: number;
  // The question alone, which every answer repeats.
  private readonly question: Buffer;

  constructor(message: Buffer) {
    this.message = message;
    const labels = new DnsLabels(message, DnsQuery.HEADER);
    const name = [];
    while (labels.hasNextLabel()) name.push(labels.nextLabel());
    this.name = name.join('.').toLowerCase();
    // After the name come the query's type and its class, two bytes each.
    this.type = message.readUInt16BE(labels.end());
    this.question = message.subarray(DnsQuery.HEADER, labels.end() + 4);
  }

  // The answer that the name is at address, an IPv4 one: to a query for anything else, such
  // as an IPv6 address, that it has none.
  answerWith(address: string) {
    if (this.type !== DnsQuery.IPV4) return this.answer(DnsQuery.ANSWERED);
    // The name asked for, by where it is in the message; that it's an IPv4 address, on the
    // internet; to forget after a second, so a host asks again; and its four bytes.
    const record = Buffer.from([0xc0, DnsQuery.HEADER, 0, DnsQuery.IPV4, 0, 1, 0, 0, 0, 1, 0, 4, ...address.split('.').map(Number)]);
    return this.answer(DnsQuery.ANSWERED, record);
  }

  // The answer that there's no such name.
  answerUnknown() {
    return this.answer(DnsQuery.ANSWERED | DnsQuery.NO_SUCH_NAME);
  }

  private answer(flags: number, ...records: Buffer[]) {
    const header = Buffer.alloc(DnsQuery.HEADER);
    this.message.copy(header, 0, 0, 2);
    header.writeUInt16BE(flags, 2);
    header.writeUInt16BE(1, 4);
    header.writeUInt16BE(records.length, 6);
    return Buffer.concat([header, this.question, ...records]);
  }
}

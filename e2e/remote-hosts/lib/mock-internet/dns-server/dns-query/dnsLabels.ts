// The labels of a name in a DNS message, such as floqix and com of floqix.com, one after
// another, as RFC 1035 lays them out: each after a byte with its length, and a 0 after the
// last. It keeps where the next one starts, so what reads the name needn't.
export class DnsLabels {
  private readonly message: Buffer;
  // Where the length of the next label is, or the 0 once the last has been read.
  private at: number;

  // start is where the name starts in message.
  constructor(message: Buffer, start: number) {
    this.message = message;
    this.at = start;
  }

  // Whether the name has any label left after those read so far.
  hasNextLabel() {
    return this.message[this.at] > 0;
  }

  nextLabel() {
    const start = this.at + 1;
    this.at = start + this.message[this.at];
    return this.message.toString('latin1', start, this.at);
  }

  // Where the message goes on after the name, once all its labels have been read.
  end() {
    return this.at + 1;
  }
}

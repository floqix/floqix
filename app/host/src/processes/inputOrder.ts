// The order that a process's inputs are written in: that of their sequence numbers, from 1,
// however late one is ready. A message to Claude is ready only once the event bus has handed it
// over (see MessageDispatcher), and everything else at once. So without this, a stop that you
// send right after a message would reach Claude before it, and Claude would then go on to it.
export class InputOrder {
  // The sequence number of the last input written, and what writes each that waits for the
  // ones before it, by its own.
  private written = 0;
  private readonly waiting = new Map<number, () => void>();

  // Has write, which writes the input whose sequence number is input, called once every input
  // before it has been written: at once, when they all have.
  inTurn(input: number, write: () => void) {
    this.waiting.set(input, write);
    for (let next = this.takeNext(); next; next = this.takeNext()) next();
  }

  // What writes the input after the last one written, which counts as written from now on, or
  // undefined while it isn't ready.
  private takeNext() {
    const next = this.waiting.get(this.written + 1);
    if (next) this.waiting.delete(++this.written);
    return next;
  }
}

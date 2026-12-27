// A line that came in on a connection that isn't a request (see IncomingRequest), saying why,
// with the ID it had, when it had one, for the answer to say which it's for.
export class InvalidRequest extends Error {
  readonly id: unknown;

  constructor(message: string, id?: unknown) {
    super(message);
    this.id = id;
  }
}

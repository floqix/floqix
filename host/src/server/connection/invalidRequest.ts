// A line that came in on a connection that isn't a request (see IncomingRequest), saying why,
// with the ID it had, or null when it had none, for the answer to say which it's for.
export class InvalidRequest extends Error {
  readonly id: number | string | null;

  constructor(message: string, id: number | string | null) {
    super(message);
    this.id = id;
  }
}

// The error that a call throws, so that a test can check many calls in one assertion, such as
// each name that a process can't take:
// names.filter((name) => ThrownError.of(() => start(name)) instanceof Refusal).
export class ThrownError {
  // What call throws, or undefined when it doesn't.
  static of(call: () => unknown): unknown {
    try {
      call();
      return undefined;
    } catch (error) {
      return error;
    }
  }
}

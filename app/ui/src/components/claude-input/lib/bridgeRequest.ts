// Its imports come by their path rather than through @/, and with their extension, so the
// tests beside this file, which Node runs, can load it.
import type { SendResult } from '../../../lib/bridge.ts';

// A request the page makes of the main process through one of its bridges, such as
// window.claude (see bridge.ts), which always answers: with what the main process
// answers, or, when the request fails instead, as when the main process has no handler
// for it, with what went wrong, in the form its answer gives that.
export class BridgeRequest {
  // What the main process answers to request (which makes it), or what failed makes of
  // what went wrong when it fails.
  static async answer<T>(request: () => Promise<T>, failed: (message: string) => T): Promise<T> {
    try {
      return await request();
    } catch (error) {
      return failed(error instanceof Error ? error.message : String(error));
    }
  }

  // What the main process answers to request (which makes it), an answer that says what
  // went wrong as its error (see SendResult), or { error } when the request fails.
  static result(request: () => Promise<SendResult>): Promise<SendResult> {
    return BridgeRequest.answer(request, (error) => ({ error }));
  }
}

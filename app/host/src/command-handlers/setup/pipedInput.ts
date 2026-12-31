import type { Readable } from 'node:stream';

// What came in on a program's input when something was piped into it, as the app's
// command pipes host-server setup its pairing code (see SetupCommandHandler), and nothing when
// nothing was.
export class PipedInput {
  // How long read waits for the input to end, in ms, when it doesn't end at once.
  private static readonly WAIT_MS = 3000;

  // Reads stream, a program's input, to its end, and resolves with what came, or with
  // what had come after WAIT_MS, as when it's a terminal no one types into, or with
  // nothing when it's a terminal. Either way it lets go of the stream once it's done, so
  // the program can end.
  static read(stream: Readable & { isTTY?: boolean }): Promise<string> {
    if (stream.isTTY) return Promise.resolve('');
    return new Promise((resolve) => {
      let text = '';
      const done = () => {
        clearTimeout(timer);
        stream.destroy();
        resolve(text);
      };
      const timer = setTimeout(done, PipedInput.WAIT_MS);
      stream.setEncoding('utf8');
      stream.on('data', (chunk: string) => {
        text += chunk;
      });
      stream.once('end', done);
      stream.once('error', done);
    });
  }
}

// What a program that a health check runs printed, and how it ended.
import type { ChildProcess } from 'node:child_process';

export class ProgramOutput {
  // What it wrote to stdout.
  readonly text: string;
  // How it ended: its exit code, or the signal that ended it.
  readonly code?: number;
  readonly signal?: NodeJS.Signals;

  private constructor(text: string, code?: number, signal?: NodeJS.Signals) {
    this.text = text;
    this.code = code;
    this.signal = signal;
  }

  // How it ended, in words that go after its name, such as "exited with code 1".
  ending() {
    return this.signal ? `was terminated by ${this.signal}` : `exited with code ${this.code ?? null}`;
  }

  // The output of child, a program just started, once it has ended, or a rejection with why it
  // couldn't start. It gets no input.
  static of(child: ChildProcess) {
    return new Promise<ProgramOutput>((resolve, reject) => {
      // This comes first: one that couldn't start for want of file descriptors has no stdin or
      // stdout, and its error, had nothing listened for it, would end the server.
      child.on('error', reject);
      let text = '';
      child.stdout?.setEncoding('utf8');
      child.stdout?.on('data', (chunk: string) => (text += chunk));
      // What it says there isn't kept, but it would wait for someone to read it.
      child.stderr?.resume();
      child.stdin?.on('error', () => {});
      child.stdin?.end();
      child.on('close', (code, signal) => resolve(new ProgramOutput(text, code ?? undefined, signal ?? undefined)));
    });
  }
}

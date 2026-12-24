// For the tests of the stand-in for claude (mockClaudeCli.main.test.ts): a MockClaudeCli
// that works in the folder /project, and keeps what it prints, each line parsed, in the
// order it came (printed), and how it ended, once it has (ended).
import type { MockScript } from './interfaces/MockScript.main.ts';
import { MockClaudeCli } from './mockClaudeCli.main.ts';

export class RecordingMockClaudeCli extends MockClaudeCli {
  readonly printed: Record<string, unknown>[] = [];
  readonly ended: { code: number | null; signal: NodeJS.Signals | null }[] = [];
  // What it has printed of a line that hasn't ended yet.
  private unfinishedLine = '';

  // A mock claude started with args, as MockClaudeCli takes them, which does as script
  // says, or answers every message with its own turn, while isSignedIn says it's signed in.
  constructor(args: string[] = [], script?: MockScript, isSignedIn?: () => boolean) {
    super(args, '/project', script, isSignedIn);
    this.on('stdout', (text) => {
      const lines = (this.unfinishedLine + text).split('\n');
      this.unfinishedLine = lines.pop() ?? '';
      for (const line of lines) this.printed.push(JSON.parse(line));
    });
    this.on('close', (code, signal) => this.ended.push({ code, signal }));
  }
}

// For the tests of the stand-in for claude (mockClaudeCli.main.test.ts): a MockClaudeCli
// that works in the folder /project, and keeps what it prints, each line parsed, in the
// order it came (printed), and how it ended, once it has (ended).
import { MockClaudeCli } from './mockClaudeCli.main.ts';

export class RecordingMockClaudeCli extends MockClaudeCli {
  readonly printed: Record<string, unknown>[] = [];
  readonly ended: { code: number | null; signal: NodeJS.Signals | null }[] = [];
  // What it has printed of a line that hasn't ended yet.
  private unfinishedLine = '';

  // A mock claude started with args, as MockClaudeCli takes them.
  constructor(args: string[] = []) {
    super(args, '/project');
    this.on('stdout', (text) => {
      const lines = (this.unfinishedLine + text).split('\n');
      this.unfinishedLine = lines.pop() ?? '';
      for (const line of lines) this.printed.push(JSON.parse(line));
    });
    this.on('close', (code, signal) => this.ended.push({ code, signal }));
  }
}

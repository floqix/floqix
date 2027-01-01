// For the tests of the mock claude (mockClaudeCli.main.test.ts): a MockClaudeCli
// that works in the folder /project, and keeps what it prints, each line parsed, in the
// order it came (printed), and how it ended, once it has (ended).
import type { ChildProcess } from 'node:child_process';
import type { MockAccount } from '../../mock-hosts/mock-host-server/mockAccount.main.ts';
import type { MockScript } from './interfaces/MockScript.main.ts';
import type { PrintedLine } from './interfaces/PrintedLine.main.ts';
import { MockClaudeCli } from './mockClaudeCli.main.ts';

export class RecordingMockClaudeCli extends MockClaudeCli {
  readonly printed: PrintedLine[] = [];
  readonly ended: { code: ChildProcess['exitCode']; signal: ChildProcess['signalCode'] }[] = [];
  // What it has printed of a line that hasn't ended yet.
  private unfinishedLine = '';

  // A mock claude started with args, as MockClaudeCli takes them, which does as script
  // says, or answers every message with its own turn, while account is signed in, when given.
  constructor(args: string[] = [], script?: MockScript, account?: MockAccount) {
    super(args, '/project', script, account);
    this.on('stdout', (text) => {
      const lines = (this.unfinishedLine + text).split('\n');
      this.unfinishedLine = lines.pop() ?? '';
      for (const line of lines) this.printed.push(JSON.parse(line));
    });
    this.on('close', (code, signal) => this.ended.push({ code, signal }));
  }
}

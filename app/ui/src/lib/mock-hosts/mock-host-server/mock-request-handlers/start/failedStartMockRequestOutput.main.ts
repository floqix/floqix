// Where a claude has got to that can't start, as Claude Code isn't installed there, which it
// says just after this has been sent, and ends.
import type { ErrorEventBody } from '../../../../../../../host/src/protocol/interfaces/ErrorEventBody.ts';
import type { ProcessEvent } from '../../../../../../../host/src/protocol/interfaces/ProcessEvent.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class FailedStartMockRequestOutput extends MockRequestOutput {
  private readonly process: string;
  private readonly tell: (event: ProcessEvent) => void;

  // For the claude asked for as the process named process. tell sends the app what it did.
  constructor(process: string, tell: (event: ProcessEvent) => void) {
    super({ result: { seq: 0, input: 0, running: true } });
    this.process = process;
    this.tell = tell;
  }

  override afterReply() {
    const failed: ProcessEvent & ErrorEventBody = { process: this.process, seq: 1, type: 'error', message: 'spawn claude ENOENT', code: 'ENOENT' };
    this.tell(failed);
    this.tell({ process: this.process, seq: 2, type: 'exit' });
  }
}

// Where the process has got to. The connection starts following it just after this has been
// sent, so its events come after the answer.
import type { Requests } from '../../../../protocol/interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class AttachRequestOutput extends RequestOutput {
  readonly result: Requests['attach']['result'];
  private readonly follow: () => void;

  constructor(result: Requests['attach']['result'], follow: () => void) {
    super();
    this.result = result;
    this.follow = follow;
  }

  override afterReply() {
    this.follow();
  }
}

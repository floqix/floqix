// Where the process has got to. The connection starts following it just after this has been
// sent, so its events come after the answer.
import type { Requests } from '../../../../interfaces/Requests.ts';
import type { ListenerAttachment } from '../../../../processes/listenerAttachment.ts';
import { RequestOutput } from '../requestOutput.ts';

export class AttachRequestOutput extends RequestOutput {
  readonly result: Requests['attach']['result'];
  private readonly attachment: ListenerAttachment;

  constructor(attachment: ListenerAttachment) {
    super();
    this.result = attachment.result;
    this.attachment = attachment;
  }

  override afterReply() {
    this.attachment.follow();
  }
}

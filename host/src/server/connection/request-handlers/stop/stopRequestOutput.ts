// Nothing but that the server is stopping, which it does once that's sent.
import { EmptyRequestOutput } from '../emptyRequestOutput.ts';

export class StopRequestOutput extends EmptyRequestOutput {
  private readonly stop: () => void;

  constructor(stop: () => void) {
    super();
    this.stop = stop;
  }

  override afterReply() {
    this.stop();
  }
}

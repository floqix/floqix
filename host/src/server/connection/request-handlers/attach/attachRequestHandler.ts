// Has the connection follow a process.
import type { Listener } from '../../../../interfaces/Listener.ts';
import type { Processes } from '../../../../processes/processes.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { AttachRequestInput } from './attachRequestInput.ts';
import { AttachRequestOutput } from './attachRequestOutput.ts';

export class AttachRequestHandler extends RequestHandler {
  private readonly processes: Processes;
  private readonly listener: Listener;

  constructor(processes: Processes, listener: Listener) {
    super();
    this.processes = processes;
    this.listener = listener;
  }

  isMatch(given: RequestInput) {
    return given.method === 'attach';
  }

  handle(given: RequestInput) {
    const input = new AttachRequestInput(given);
    const attachment = this.processes.attach(input.process, input.after, this.listener);
    return new AttachRequestOutput(attachment.result, () => attachment.follow());
  }
}

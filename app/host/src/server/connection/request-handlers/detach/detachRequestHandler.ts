// Has the connection stop following a process.
import type { Listener } from '../../../../interfaces/Listener.ts';
import type { Processes } from '../../../../processes/processes.ts';
import { EmptyRequestOutput } from '../emptyRequestOutput.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { DetachRequestInput } from './detachRequestInput.ts';

export class DetachRequestHandler extends RequestHandler {
  private readonly processes: Processes;
  private readonly listener: Listener;

  constructor(processes: Processes, listener: Listener) {
    super();
    this.processes = processes;
    this.listener = listener;
  }

  isMatch(given: RequestInput) {
    return given.method === 'detach';
  }

  handle(given: RequestInput) {
    const input = new DetachRequestInput(given);
    this.processes.detach(input.process, this.listener);
    return new EmptyRequestOutput();
  }
}

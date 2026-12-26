// Sends a process a signal.
import type { Processes } from '../../../../processes/processes.ts';
import { EmptyRequestOutput } from '../emptyRequestOutput.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { KillRequestInput } from './killRequestInput.ts';

export class KillRequestHandler extends RequestHandler {
  private readonly processes: Processes;

  constructor(processes: Processes) {
    super();
    this.processes = processes;
  }

  isMatch(given: RequestInput) {
    return given.method === 'kill';
  }

  handle(given: RequestInput) {
    const input = new KillRequestInput(given);
    this.processes.kill(input.process, input.signal);
    return new EmptyRequestOutput();
  }
}

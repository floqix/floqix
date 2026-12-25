// Ends a process's input.
import type { Processes } from '../../../../processes/processes.ts';
import { EmptyRequestOutput } from '../emptyRequestOutput.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { EndRequestInput } from './endRequestInput.ts';

export class EndRequestHandler extends RequestHandler {
  private readonly processes: Processes;

  constructor(processes: Processes) {
    super();
    this.processes = processes;
  }

  isMatch(given: RequestInput) {
    return given.method === 'end';
  }

  handle(given: RequestInput) {
    const input = new EndRequestInput(given);
    this.processes.end(input.process, input.input);
    return new EmptyRequestOutput();
  }
}

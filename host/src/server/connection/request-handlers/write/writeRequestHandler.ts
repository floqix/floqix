// Writes to a process's input.
import type { Processes } from '../../../../processes/processes.ts';
import { EmptyRequestOutput } from '../emptyRequestOutput.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { WriteRequestInput } from './writeRequestInput.ts';

export class WriteRequestHandler extends RequestHandler {
  private readonly processes: Processes;

  constructor(processes: Processes) {
    super();
    this.processes = processes;
  }

  isMatch(given: RequestInput) {
    return given.method === 'write';
  }

  handle(given: RequestInput) {
    const input = new WriteRequestInput(given);
    this.processes.write(input.process, input.input, input.data);
    return new EmptyRequestOutput();
  }
}

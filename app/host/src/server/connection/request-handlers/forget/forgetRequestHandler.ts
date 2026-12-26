// Deletes the record of a process that has ended.
import type { Processes } from '../../../../processes/processes.ts';
import { EmptyRequestOutput } from '../emptyRequestOutput.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { ForgetRequestInput } from './forgetRequestInput.ts';

export class ForgetRequestHandler extends RequestHandler {
  private readonly processes: Processes;

  constructor(processes: Processes) {
    super();
    this.processes = processes;
  }

  isMatch(given: RequestInput) {
    return given.method === 'forget';
  }

  handle(given: RequestInput) {
    const input = new ForgetRequestInput(given);
    this.processes.forget(input.process);
    return new EmptyRequestOutput();
  }
}

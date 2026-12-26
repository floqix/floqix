// Lists every process the server has a record of.
import type { Processes } from '../../../../processes/processes.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { ListRequestOutput } from './listRequestOutput.ts';

export class ListRequestHandler extends RequestHandler {
  private readonly processes: Processes;

  constructor(processes: Processes) {
    super();
    this.processes = processes;
  }

  isMatch(given: RequestInput) {
    return given.method === 'list';
  }

  handle() {
    return new ListRequestOutput({ processes: this.processes.list() });
  }
}

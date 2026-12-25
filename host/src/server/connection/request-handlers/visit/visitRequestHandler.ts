// Goes to a page for the browser on the local machine, on the localhost of a process here.
import type { Processes } from '../../../../processes/processes.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { VisitRequestInput } from './visitRequestInput.ts';
import { VisitRequestOutput } from './visitRequestOutput.ts';

export class VisitRequestHandler extends RequestHandler {
  private readonly processes: Processes;

  constructor(processes: Processes) {
    super();
    this.processes = processes;
  }

  isMatch(given: RequestInput) {
    return given.method === 'visit';
  }

  handle(given: RequestInput) {
    const input = new VisitRequestInput(given);
    return new VisitRequestOutput(this.processes.visit(input.process, input.url));
  }
}

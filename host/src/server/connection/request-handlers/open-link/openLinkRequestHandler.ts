// Takes a page that a process opens in a browser, for the app to open.
import type { Processes } from '../../../../processes/processes.ts';
import { EmptyRequestOutput } from '../emptyRequestOutput.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { OpenLinkRequestInput } from './openLinkRequestInput.ts';

export class OpenLinkRequestHandler extends RequestHandler {
  private readonly processes: Processes;

  constructor(processes: Processes) {
    super();
    this.processes = processes;
  }

  isMatch(given: RequestInput) {
    return given.method === 'openLink';
  }

  handle(given: RequestInput) {
    const input = new OpenLinkRequestInput(given);
    this.processes.openLink(input.process, input.url);
    return new EmptyRequestOutput();
  }
}

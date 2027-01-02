// Starts claude as a new process, whose events the connection gets.
import type { Listener } from '../../../interfaces/Listener.ts';
import type { Processes } from '../../../processes/processes.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { StartRequestInput } from './startRequestInput.ts';
import { StartRequestOutput } from './startRequestOutput.ts';

export class StartRequestHandler extends RequestHandler {
  private readonly processes: Processes;
  private readonly listener: Listener;

  constructor(processes: Processes, listener: Listener) {
    super();
    this.processes = processes;
    this.listener = listener;
  }

  isMatch(given: RequestInput) {
    return given.method === 'start';
  }

  handle(given: RequestInput) {
    const input = new StartRequestInput(given);
    const { links, plugin, customizations, copies, claude } = input;
    return new StartRequestOutput(this.processes.start(input.process, input.args, input.cwd, this.listener, { links, plugin, customizations, copies, claude }));
  }
}

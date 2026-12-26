// Starts claude as a new process, whose events the connection gets.
import type { Listener } from '../../../../interfaces/Listener.ts';
import type { Processes } from '../../../../processes/processes.ts';
import { Refusal } from '../../../../refusal.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { StartRequestInput } from './startRequestInput.ts';
import { StartRequestOutput } from './startRequestOutput.ts';

export class StartRequestHandler extends RequestHandler {
  private readonly processes: Processes;
  private readonly listener: Listener;
  private readonly local: boolean;

  // On the local machine (local), the app gives the claude to run.
  constructor(processes: Processes, listener: Listener, local: boolean) {
    super();
    this.processes = processes;
    this.listener = listener;
    this.local = local;
  }

  isMatch(given: RequestInput) {
    return given.method === 'start';
  }

  handle(given: RequestInput) {
    const input = new StartRequestInput(given);
    if (input.claude && !this.local) throw new Refusal('Only the host server on the local machine runs a claude that the app gives.');
    const { links, plugin, claude } = input;
    return new StartRequestOutput(this.processes.start(input.process, input.args, input.cwd, this.listener, { links, plugin, claude }));
  }
}

// Installs Claude Code, with its installer as a new process, whose events the connection gets.
import type { Listener } from '../../../../interfaces/Listener.ts';
import type { Processes } from '../../../../processes/processes.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { InstallRequestInput } from './installRequestInput.ts';
import { InstallRequestOutput } from './installRequestOutput.ts';

export class InstallRequestHandler extends RequestHandler {
  private readonly processes: Processes;
  private readonly listener: Listener;

  constructor(processes: Processes, listener: Listener) {
    super();
    this.processes = processes;
    this.listener = listener;
  }

  isMatch(given: RequestInput) {
    return given.method === 'install';
  }

  handle(given: RequestInput) {
    const input = new InstallRequestInput(given);
    return new InstallRequestOutput(this.processes.install(input.process, this.listener));
  }
}

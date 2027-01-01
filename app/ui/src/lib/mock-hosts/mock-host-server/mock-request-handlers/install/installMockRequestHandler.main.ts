// Runs Claude Code's installer (see MockClaudeInstaller).
import type { ProcessEvent } from '../../../../../../../host/src/protocol/interfaces/ProcessEvent.ts';
import type { MockHost } from '../../interfaces/MockHost.main.ts';
import { MockClaudeInstaller } from '../../mockClaudeInstaller.main.ts';
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockRequestInput } from '../mockRequestInput.main.ts';
import { InstallMockRequestInput } from './installMockRequestInput.main.ts';
import { InstallMockRequestOutput } from './installMockRequestOutput.main.ts';

export class InstallMockRequestHandler extends MockRequestHandler {
  private readonly host: MockHost;
  private readonly installers: Map<string, MockClaudeInstaller>;
  private readonly tell: (event: ProcessEvent) => void;

  constructor(host: MockHost, installers: Map<string, MockClaudeInstaller>, tell: (event: ProcessEvent) => void) {
    super();
    this.host = host;
    this.installers = installers;
    this.tell = tell;
  }

  isMatch(given: MockRequestInput): given is MockRequestInput {
    return given.method === 'install' && !this.host.old;
  }

  handle(given: MockRequestInput) {
    const { process } = new InstallMockRequestInput(given);
    const installer = new MockClaudeInstaller(process, this.host, this.tell);
    this.installers.set(process, installer);
    return new InstallMockRequestOutput(installer);
  }
}

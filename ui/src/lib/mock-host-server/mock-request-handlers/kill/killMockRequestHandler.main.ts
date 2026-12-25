// Ends a claude, or Claude Code's installer.
import type { MockClaudeInstaller } from '../../mockClaudeInstaller.main.ts';
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockRequestInput } from '../mockRequestInput.main.ts';
import { KillMockRequestOutput } from './killMockRequestOutput.main.ts';

export class KillMockRequestHandler extends MockRequestHandler {
  private readonly installers: Map<string, MockClaudeInstaller>;

  constructor(installers: Map<string, MockClaudeInstaller>) {
    super();
    this.installers = installers;
  }

  isMatch(given: MockRequestInput): given is MockRequestInput {
    return given.method === 'kill' && this.running(given) !== undefined;
  }

  handle(given: MockRequestInput) {
    return new KillMockRequestOutput(this.running(given));
  }

  // The claude, or the installer, that given is for, when it runs there.
  private running(given: MockRequestInput) {
    return given.claude ?? this.installers.get(given.params.process ?? '');
  }
}

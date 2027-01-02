// A mock of an SSH connection to a server that the app has no host key for yet, for the tests
// of PairingAttempt: it joins the app to what the test gives it, and was shown the host key
// that the test says.
import type { ConnectCommand } from '../../hostServerConnection.main.ts';
import { UnverifiedConnection } from './unverifiedConnection.main.ts';

export class MockUnverifiedConnection extends UnverifiedConnection {
  readonly command: ConnectCommand;
  private readonly shownKey: string;
  private readonly said: string;

  // A connection through command, which was shown shownKey, or no host key when that's '', and
  // whose ssh said said.
  constructor(command: ConnectCommand, shownKey = '', said = '') {
    super();
    this.command = command;
    this.shownKey = shownKey;
    this.said = said;
  }

  hostKey() {
    return this.shownKey;
  }

  async whatItSaid() {
    return this.said;
  }

  async close() {
    this.command.kill();
  }
}

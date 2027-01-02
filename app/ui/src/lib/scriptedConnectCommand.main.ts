// A mock of what joins the app to a host server (see ConnectCommand), for the tests of connections
// that never reach one: it says what the test has it say, as ssh does of what went wrong, and ends
// then, or says nothing until it's killed. It runs no program, whose start takes seconds on a busy
// machine, and would count towards how long the app gives a host to answer.
import { PassThrough } from 'node:stream';
import type { ConnectCommand } from './interfaces/ConnectCommand.main.ts';

export class ScriptedConnectCommand implements ConnectCommand {
  readonly stdin = new PassThrough();
  readonly stdout = new PassThrough();
  readonly stderr = new PassThrough();
  // Whether it was killed, rather than left to end by itself.
  wasKilled = false;

  // One that ends by itself, once it has said said on stderr.
  static thatSaid(said: string) {
    const command = new ScriptedConnectCommand();
    command.stderr.end(said);
    command.stdout.end();
    return command;
  }

  kill() {
    this.wasKilled = true;
    this.stdout.destroy();
    return true;
  }
}

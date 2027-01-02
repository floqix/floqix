// The program that MockClaudeCli runs in place of claude. It prints how it was started as
// a line of JSON, and then answers each line it reads: "exit N" ends it with code N,
// "stderr TEXT" writes TEXT to stderr, "env NAME" says what NAME is in its environment, as
// {"env": value}, "state STATE" says that its session's state is STATE, in the message claude
// says it in, and any other line comes back as {"echo": line}. When its input ends, it
// prints {"bye": true} and ends. Asked for its sign-in as text, `auth status --text`, it says
// what MockClaudeCli was given and ends with code 0, or with code 1 when that was nothing, as
// claude does when it isn't signed in. Asked to update itself, `update`, it says that it's up to
// date and ends. It's an entry point: Node runs this file, and nothing imports it, so its class
// isn't exported.
import readline from 'node:readline';
import type { MockClaudeStart } from './MockClaudeStart.ts';

class MockClaudeProgram {
  // What MockClaudeCli puts before claude's own arguments, with what to say of its sign-in.
  private static readonly AUTH_STATUS = '--auth-status=';

  private readonly args = process.argv.slice(2);
  private readonly lines = readline.createInterface({ input: process.stdin });
  // Whether it was told to exit, so it ends without the bye that the end of its input brings.
  private exiting = false;

  run() {
    const authStatus = this.takeAuthStatus();
    const command = this.args.join(' ');
    if (command === 'auth status --text') {
      process.stdout.write(`${authStatus ?? 'Not logged in. Run claude auth login to authenticate.'}\n`);
      this.exitWith(authStatus === undefined ? 1 : 0);
      return;
    }
    if (command === 'update') {
      process.stdout.write('The mock claude is up to date\n');
      this.exitWith(0);
      return;
    }
    const start: MockClaudeStart = { args: this.args, cwd: process.cwd(), nodeOptions: process.env.NODE_OPTIONS ?? null };
    MockClaudeProgram.print(start);
    this.lines.on('line', (line) => this.answer(line));
    this.lines.on('close', () => {
      if (!this.exiting) MockClaudeProgram.print({ bye: true });
    });
  }

  // Takes what to say of its sign-in from the arguments, if it's there.
  private takeAuthStatus() {
    if (!this.args[0]?.startsWith(MockClaudeProgram.AUTH_STATUS)) return undefined;
    return this.args.shift()?.slice(MockClaudeProgram.AUTH_STATUS.length);
  }

  private answer(line: string) {
    const [word, ...rest] = line.split(' ');
    const text = rest.join(' ');
    if (word === 'exit') this.exitWith(Number(text));
    else if (word === 'stderr') process.stderr.write(`${text}\n`);
    else if (word === 'env') MockClaudeProgram.print({ env: process.env[text] ?? null });
    else if (word === 'state') MockClaudeProgram.print({ type: 'system', subtype: 'session_state_changed', state: text, session_id: 'mock-session' });
    else MockClaudeProgram.print({ echo: line });
  }

  private exitWith(code: number) {
    this.exiting = true;
    process.exitCode = code;
    this.lines.close();
    process.stdin.destroy();
  }

  private static print(message: unknown) {
    process.stdout.write(`${JSON.stringify(message)}\n`);
  }
}

new MockClaudeProgram().run();

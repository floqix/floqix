// The program that MockClaudeCli runs in place of claude. It prints how it was started as
// a line of JSON, and then answers each line it reads: "exit N" ends it with code N,
// "stderr TEXT" writes TEXT to stderr, "env NAME" says what NAME is in its environment, as
// {"env": value}, "state STATE" says that its session's state is STATE, in the message claude
// says it in, and any other line comes back as {"echo": line}. When its input ends, it
// prints {"bye": true} and ends. It's an entry point: Node runs this file, and nothing
// imports it, so its class isn't exported.
import readline from 'node:readline';

class MockClaudeProgram {
  private readonly lines = readline.createInterface({ input: process.stdin });
  // Whether it was told to exit, so it ends without the bye that the end of its input brings.
  private exiting = false;

  run() {
    MockClaudeProgram.print({ args: process.argv.slice(2), cwd: process.cwd(), nodeOptions: process.env.NODE_OPTIONS ?? null });
    this.lines.on('line', (line) => this.answer(line));
    this.lines.on('close', () => {
      if (!this.exiting) MockClaudeProgram.print({ bye: true });
    });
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

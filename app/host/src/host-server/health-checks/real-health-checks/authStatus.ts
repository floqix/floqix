// What claude says of its sign-in on this host, `claude auth status`, as the health check asks
// it over and over. claude only reads the sign-in that's saved for that: it doesn't use it,
// renew it or change it. It's never stopped, however long it takes, as stopping claude while it
// renews a sign-in can lose it, and it never runs twice at once: whoever asks while it runs
// gets what that one says.
import os from 'node:os';
import type { ClaudeCli } from '../../../claude-cli/claudeCli.ts';
import { ClaudeCliProvider } from '../../../claude-cli/claudeCliProvider.ts';
import type { ClaudeProgram } from '../../../protocol/interfaces/ClaudeProgram.ts';
import { ServerEnvironment } from '../../../server-environment/serverEnvironment.ts';
import { ProgramOutput } from './programOutput.ts';

export class AuthStatus {
  // How long whoever asks waits for claude, in ms.
  private static readonly LIMIT_MS = 60_000;

  private readonly claude: ClaudeCli;
  private readonly limitMs: number;
  // What the claude that runs now will say, while one does.
  private asking?: ReturnType<AuthStatus['ask']>;

  // Asks claude, unless the app gives another.
  constructor(claude: ClaudeCli, limitMs = AuthStatus.LIMIT_MS) {
    this.claude = claude;
    this.limitMs = limitMs;
  }

  // What claude prints when it's signed in, or undefined when it says that it isn't, for the
  // claude that the app gives (given), if it gives one. Rejects when it can't say: it can't start,
  // takes too long, or exits some other way than it should.
  async read(given?: ClaudeProgram) {
    this.asking ??= this.ask(given).finally(() => (this.asking = undefined));
    const late = Promise.withResolvers<never>();
    const timer = setTimeout(() => late.reject(new Error(`claude didn't say within ${this.limitMs / 1000} s whether it's signed in`)), this.limitMs);
    try {
      return await Promise.race([this.asking, late.promise]);
    } finally {
      clearTimeout(timer);
    }
  }

  private async ask(given?: ClaudeProgram) {
    const claude = given ? ClaudeCliProvider.get(given.program) : this.claude;
    // It would send telemetry each time, and keep a file of what it couldn't send.
    const env = { ...(given?.env ?? ServerEnvironment.forPrograms()), DISABLE_TELEMETRY: '1' };
    const output = await ProgramOutput.of(claude.start(['auth', 'status', '--text'], os.homedir(), env));
    if (output.code === 0) return output.text;
    // It exits with 1 when it isn't signed in.
    if (output.code === 1) return undefined;
    throw new Error(`claude ${output.ending()}`);
  }
}

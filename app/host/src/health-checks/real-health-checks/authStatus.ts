// What claude says of its sign-in on this host, `claude auth status`, as the health check asks
// it over and over. claude only reads the sign-in that's saved for that: it doesn't use it,
// renew it or change it. It's never stopped, however long it takes, as stopping claude while it
// renews a sign-in can lose it, and it never runs twice at once: whoever asks while it runs
// gets what that one says.
import os from 'node:os';
import type { ClaudeCli } from '../../claude-cli/claudeCli.ts';
import { RealClaudeCli } from '../../claude-cli/realClaudeCli.ts';
import type { ClaudeProgram } from '../../interfaces/ClaudeProgram.ts';
import { ServerEnvironment } from '../../serverEnvironment.ts';
import { ProgramOutput } from './programOutput.ts';

export class AuthStatus {
  // How long whoever asks waits for claude, in ms.
  private static readonly LIMIT_MS = 60_000;

  private readonly claude: ClaudeCli;
  private readonly limitMs: number;
  // What the claude that runs now will say, while one does.
  private asking: Promise<string> | undefined;

  // Asks claude, unless the app gives another.
  constructor(claude: ClaudeCli, limitMs = AuthStatus.LIMIT_MS) {
    this.claude = claude;
    this.limitMs = limitMs;
  }

  // What claude prints when it's signed in, for the claude that the app gives (given), if it
  // gives one. Rejects when it can't start, isn't signed in, or takes too long.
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
    const claude = given ? new RealClaudeCli(given.program) : this.claude;
    // It would send telemetry each time, and keep a file of what it couldn't send.
    const env = { ...(given?.env ?? ServerEnvironment.forPrograms()), DISABLE_TELEMETRY: '1' };
    const { text, code } = await ProgramOutput.of(claude.start(['auth', 'status', '--text'], os.homedir(), env));
    // It exits with 1 when it isn't signed in.
    if (code !== 0) throw new Error("claude isn't signed in");
    return text;
  }
}

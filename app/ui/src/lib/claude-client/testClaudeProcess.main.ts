// For the tests that start the claude that's installed, as the app starts one, and have it do
// what doesn't go to the model: claude, with the app's client of it, which the test ends.
import type { ChildProcess } from 'node:child_process';
import { ChildProcessClaudeCli } from '../claude-cli/childProcessClaudeCli.main.ts';
import { ClaudeClient } from './claudeClient.main.ts';
import type { ClaudeListener } from './interfaces/ClaudeListener.main.ts';

export class TestClaudeProcess {
  readonly client: ClaudeClient;
  private readonly cli: ChildProcessClaudeCli;
  // Resolves with claude's exit code once it has exited, as Node gives a child process's.
  private readonly exited: Promise<ChildProcess['exitCode']>;

  // Starts claude with args after those that have it talk to the app, in the folder cwd, for
  // listener to hear of what it does.
  constructor(args: string[], cwd?: string, listener?: Partial<ClaudeListener>) {
    this.cli = new ChildProcessClaudeCli([...ClaudeClient.ARGS, ...args], cwd);
    this.client = new ClaudeClient(this.cli, listener);
    this.exited = new Promise((resolve) => this.cli.on('close', (code) => resolve(code)));
  }

  // Whether claude is installed: whether it starts, as it does here only to say its version. A
  // test that needs it skips itself where it isn't.
  static isInstalled() {
    const cli = new ChildProcessClaudeCli(['--version']);
    return new Promise<boolean>((resolve) => {
      cli.on('error', (error) => resolve(error.code !== 'ENOENT'));
      cli.on('close', () => resolve(true));
    });
  }

  // Lets claude end by itself, once it has done what it was told, and resolves with its exit code.
  end() {
    this.cli.end();
    return this.exited;
  }

  // Ends claude, and resolves once it has exited, such as before a test deletes the folder that
  // claude works in, which Windows won't delete before.
  async stop() {
    this.cli.giveUp();
    await this.exited;
  }
}

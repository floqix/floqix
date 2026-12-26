// For the tests that ask claude what doesn't go to the model (sessionSkills.main.test.ts):
// claude, started as the app starts a chat's (see TabClaude in tabClaude.main.ts),
// which keeps the lines of JSON it prints until a test takes them (next). A test sends it
// a control request and gets its answer (ask), and ends it (stop).
import type { ChildProcessWithoutNullStreams } from 'node:child_process';
import crypto from 'node:crypto';
import { ClaudeCommand } from '../../../../lib/claudeCommand.main.ts';

// What the tests read of a line claude prints.
type Message = {
  type?: string;
  subtype?: string;
  commands?: { name?: string }[];
  response?: { subtype?: string; request_id?: string; response?: Reply };
};

// What the tests read of claude's answer to a control request: the commands it loaded,
// skills among them, for initialize; the skills it loaded, for reload_skills; and the
// settings it applies, for get_settings.
type Reply = {
  commands?: { name?: string }[];
  skills?: { name?: string }[];
  effective?: { permissions?: { additionalDirectories?: string[] } };
};

export class TestClaudeProcess {
  private readonly child: ChildProcessWithoutNullStreams;
  // Resolves once claude has exited.
  private readonly exited: Promise<unknown>;
  // What it has printed that no test has taken yet, and what it has printed of a line
  // that hasn't ended yet.
  private readonly messages: Message[] = [];
  private unfinishedLine = '';

  private constructor(child: ChildProcessWithoutNullStreams) {
    this.child = child;
    this.exited = new Promise((resolve) => child.on('close', resolve));
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (chunk: string) => this.read(chunk));
    child.stdin.on('error', () => {});
  }

  // Starts claude with args, in cwd, and resolves once it has. Rejects where claude can't
  // start.
  static async start(args: string[], cwd: string) {
    const child = ClaudeCommand.spawn(['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', ...args], { cwd });
    const claude = new TestClaudeProcess(child);
    await new Promise<void>((resolve, reject) => {
      child.on('error', reject);
      child.on('spawn', () => resolve());
    });
    return claude;
  }

  // Waits up to ms for a line it prints that matches, and takes it, or resolves with
  // nothing once it has exited or the time is up.
  async next(matches: (message: Message) => boolean, ms = 30_000) {
    const until = Date.now() + ms;
    while (Date.now() < until && this.child.exitCode === null) {
      const index = this.messages.findIndex(matches);
      if (index >= 0) return this.messages.splice(index, 1)[0];
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    return this.messages.find(matches);
  }

  // Sends claude a control request, and resolves with its answer.
  async ask(request: Record<string, unknown>) {
    const id = crypto.randomUUID();
    this.child.stdin.write(`${JSON.stringify({ type: 'control_request', request_id: id, request })}\n`);
    return (await this.next((message) => message.type === 'control_response' && message.response?.request_id === id))?.response;
  }

  // Ends claude, and resolves once it has exited.
  async stop() {
    this.child.kill();
    await this.exited;
  }

  private read(chunk: string) {
    const lines = (this.unfinishedLine + chunk).split('\n');
    this.unfinishedLine = lines.pop() ?? '';
    for (const line of lines) {
      try {
        // A line of JSON from claude, which the tests only read.
        this.messages.push(JSON.parse(line) as Message);
      } catch {
        // Not JSON.
      }
    }
  }
}

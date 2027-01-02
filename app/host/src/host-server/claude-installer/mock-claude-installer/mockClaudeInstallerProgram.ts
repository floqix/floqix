// The program that MockClaudeInstaller runs in place of Claude Code's installer. Once its
// input has ended, it prints how it was run as a line of JSON, the folder it runs in and what
// came in, {"cwd": folder, "input": text}, and then does what its argument says, an
// InstallerOutcome in JSON. It's an entry point: Node runs this file, and nothing imports it,
// so its class isn't exported.
import { text } from 'node:stream/consumers';
import type { InstallerOutcome } from './InstallerOutcome.ts';

class MockClaudeInstallerProgram {
  async run() {
    // MockClaudeInstaller wrote it.
    const { stdout, stderr, code } = JSON.parse(process.argv[2]) as InstallerOutcome;
    const input = await text(process.stdin);
    process.stdout.write(`${JSON.stringify({ cwd: process.cwd(), input })}\n${stdout}`);
    process.stderr.write(stderr);
    process.exitCode = code;
  }
}

void new MockClaudeInstallerProgram().run();

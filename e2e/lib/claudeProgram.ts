// The claude that a test installs in the app's home folder (see InstalledClaude), as a
// program of its own, which the host server on the local machine runs as it runs claude. It's the mock
// claude that --mock-claude runs inside the app (see MockClaudeCli in app/ui/), given this
// program's input and output, which answers with the turns in the file its first argument
// names. It's an entry point: Node runs this file, and nothing imports it.
import { MockClaudeCli } from '../../app/ui/src/lib/claude-cli/mock-claude-cli/mockClaudeCli.main.ts';
import { MockScriptFile } from '../../app/ui/src/components/claude-input/lib/tab-claude/claude-start/mockScriptFile.main.ts';

class ClaudeProgram {
  run() {
    const [script = '', ...args] = process.argv.slice(2);
    const claude = new MockClaudeCli(args, undefined, MockScriptFile.read(script));
    claude.on('stdout', (text) => process.stdout.write(text));
    claude.on('stderr', (text) => process.stderr.write(text));
    claude.on('close', (code) => process.exit(code ?? 1));
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (text: string) => claude.write(text));
    process.stdin.on('end', () => claude.end());
  }
}

new ClaudeProgram().run();

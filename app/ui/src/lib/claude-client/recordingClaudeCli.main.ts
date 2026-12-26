// What the tests give a ClaudeClient in place of a claude that runs: it keeps what the app
// writes to it (text), and each line of that parsed (written), as what the test reads of it
// (Line), and prints what the test has it print.
import { ClaudeCli } from '../claude-cli/claudeCli.main.ts';

export class RecordingClaudeCli<Line> extends ClaudeCli {
  text = '';
  readonly written: Line[] = [];

  write(text: string) {
    this.text += text;
    this.written.push(JSON.parse(text));
  }

  end() {}

  // Has claude print messages, in one piece.
  print(...messages: object[]) {
    this.emit('stdout', messages.map((message) => `${JSON.stringify(message)}\n`).join(''));
  }
}

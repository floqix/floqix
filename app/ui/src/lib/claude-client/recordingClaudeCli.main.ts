// What the tests give a ClaudeClient in place of a claude that runs: it keeps what the app
// writes to it (text), each line of that parsed (written), as what the test reads of it (Line),
// those sent as a message to Claude (messages), and how often its input was ended (timesEnded),
// and prints what the test has it print.
import { ClaudeCli } from '../claude-cli/claudeCli.main.ts';
import type { ControlResponseContent } from './interfaces/ControlResponseContent.main.ts';

export class RecordingClaudeCli<Line = unknown> extends ClaudeCli {
  text = '';
  readonly written: Line[] = [];
  readonly messages: Line[] = [];
  timesEnded = 0;

  write(text: string) {
    this.text += text;
    this.written.push(JSON.parse(text));
  }

  override sendMessage(text: string) {
    this.messages.push(JSON.parse(text));
    super.sendMessage(text);
  }

  end() {
    this.timesEnded += 1;
  }

  // Has claude print messages, in one piece.
  print(...messages: object[]) {
    this.emit('stdout', messages.map((message) => `${JSON.stringify(message)}\n`).join(''));
  }

  // Has claude answer the app's last request.
  answer(response: ControlResponseContent) {
    // The app's own line, which is a request here, so it has an ID.
    const { request_id } = this.written.at(-1) as { request_id: string };
    this.print({ type: 'control_response', response: { ...response, request_id } });
  }
}

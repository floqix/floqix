// What the tests give what writes to a chat's claude, such as ControlRequests and
// PendingPermissions, in its place: a claude that only keeps what the app writes to it, each
// line parsed, as what the test reads of it (Line).
import { ClaudeCli } from '../../../lib/claude-cli/claudeCli.main.ts';

export class WrittenClaudeCli<Line> extends ClaudeCli {
  readonly written: Line[] = [];

  write(text: string) {
    this.written.push(JSON.parse(text));
  }

  end() {}
}

import { OutsideEvent } from './outsideEvent.main.ts';

// Claude Code being downloaded, with Anthropic's installer (see OutsideEvent).
export class ClaudeCodeDownloadedEvent extends OutsideEvent {
  readonly name = 'claude-code-downloaded';
}

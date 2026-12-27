import { OutsideEvent } from './outsideEvent.ts';

// Claude Code being downloaded, with Anthropic's installer.
export class ClaudeCodeDownloaded extends OutsideEvent {
  readonly name = 'claude-code-downloaded';
}

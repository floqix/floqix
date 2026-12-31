import { OutsideEvent } from './outsideEvent.main.ts';

// The claude command being set up, once Claude Code has been downloaded (see OutsideEvent).
export class ClaudeCodeSetUpEvent extends OutsideEvent {
  readonly name = 'claude-code-set-up';
}

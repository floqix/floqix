import { OutsideEvent } from './outsideEvent.ts';

// The claude command being set up, once Claude Code has been downloaded.
export class ClaudeCodeSetUp extends OutsideEvent {
  readonly name = 'claude-code-set-up';
}

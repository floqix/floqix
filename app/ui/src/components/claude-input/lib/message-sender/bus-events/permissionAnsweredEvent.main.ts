// Runs in the main process (see the top of main.ts): you've allowed or denied what Claude asked to
// do (see AnswerGivenEvent).
import type { ClaudeRun } from '../../chat-runs/claude-run/claudeRun.main.ts';
import { AnswerGivenEvent } from './answerGivenEvent.main.ts';

export class PermissionAnsweredEvent extends AnswerGivenEvent {
  // What you answered (see PermissionAnswer).
  readonly decision: string;

  constructor(run: ClaudeRun, requestId: string, decision: string) {
    super(run, requestId);
    this.decision = decision;
  }

  // Denying stops Claude.
  letsClaudeGoOn() {
    return this.decision !== 'deny';
  }

  protected giveIn(run: ClaudeRun) {
    return run.answerPermission(this.requestId, this.decision);
  }

  override metadata() {
    return { ...super.metadata(), decision: this.decision };
  }
}

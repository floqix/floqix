// Runs in the main process (see the top of main.ts): you've answered the questions Claude asked
// you (see AnswerGivenEvent).
import type { QuestionsReply } from '../../../../../lib/bridge.ts';
import type { ClaudeRun } from '../../chat-runs/claude-run/claudeRun.main.ts';
import { AnswerGivenEvent } from './answerGivenEvent.main.ts';

export class QuestionsAnsweredEvent extends AnswerGivenEvent {
  // What you answered, checked (see AskedQuestions.replyOf).
  readonly reply: QuestionsReply;

  constructor(run: ClaudeRun, requestId: string, reply: QuestionsReply) {
    super(run, requestId);
    this.reply = reply;
  }

  letsClaudeGoOn() {
    return true;
  }

  protected giveIn(run: ClaudeRun) {
    return run.answerQuestions(this.requestId, this.reply);
  }

  override metadata() {
    return { ...super.metadata(), reply: this.reply };
  }
}

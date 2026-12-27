// Reads your answers to a question call (see AskedQuestions.answered), once it has them.
import { AskedQuestions } from '../../../../../askedQuestions.main.ts';
import { ToolResultHandler } from '../toolResultHandler.main.ts';
import type { ToolResultInput } from '../toolResultInput.main.ts';
import { ToolResultOutput } from '../toolResultOutput.main.ts';

export class QuestionToolResultHandler extends ToolResultHandler {
  isMatch(given: ToolResultInput) {
    return given.step.kind === 'question';
  }

  handle(given: ToolResultInput) {
    return new ToolResultOutput(given.step.status === 'done' ? AskedQuestions.answered(given.details) : {});
  }
}

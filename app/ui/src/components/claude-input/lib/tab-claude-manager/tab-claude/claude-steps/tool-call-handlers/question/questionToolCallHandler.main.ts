// Keeps a question call's questions, without their previews (see AskedQuestions.stepInput).
import { AskedQuestions } from '../../../../../askedQuestions.main.ts';
import { ToolCallHandler } from '../toolCallHandler.main.ts';
import type { ToolCallInput } from '../toolCallInput.main.ts';
import { ToolCallOutput } from '../toolCallOutput.main.ts';

export class QuestionToolCallHandler extends ToolCallHandler {
  isMatch(given: ToolCallInput) {
    return given.kind === 'question';
  }

  handle(given: ToolCallInput) {
    return new ToolCallOutput(AskedQuestions.stepInput(given.input));
  }
}

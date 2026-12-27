// Its imports come by their path rather than through @/, so the tests that Node runs can load
// what uses it.
import type { PermissionAnswer, QuestionsAnswer, RequestAnswer } from '../../../lib/bridge.ts';

// Tells your answers to what Claude waits on you for apart: a PermissionAnswer from a
// QuestionsAnswer.
export class RequestAnswers {
  // Whether answer allows or denies what Claude asked.
  static isPermissionAnswer(answer: RequestAnswer): answer is PermissionAnswer {
    return 'decision' in answer;
  }

  // Whether answer answers the questions Claude asked.
  static isQuestionsAnswer(answer: RequestAnswer): answer is QuestionsAnswer {
    return !RequestAnswers.isPermissionAnswer(answer);
  }
}

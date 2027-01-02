import type { PermissionResult } from '../../../../../lib/claude-client/interfaces/PermissionResult.main.ts';
import type { PermissionAnsweringClaude } from './PermissionAnsweringClaude.main.ts';

// A claude for the tests, which records the answers it's given (answers), each as the ID of its
// request and whether that goes ahead.
export class AnswerRecordingClaude implements PermissionAnsweringClaude {
  readonly answers: [string, string][] = [];

  answerPermission(id: string, { behavior }: PermissionResult) {
    this.answers.push([id, behavior]);
  }
}

// Tests for how the conversation tells of a call that asked you questions, once it's
// over (questionCall.ts and optionLabel.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ToolStep } from '../../../../../../../lib/bridge.ts';
import { OptionLabel } from './optionLabel.ts';
import { QuestionCall } from './questionCall.ts';

// A call that asked two questions, as its step keeps it, by how it ended (status).
function questionCall(status: ToolStep['status']): ToolStep {
  return {
    id: 'ask-1',
    type: 'tool',
    tool: 'AskUserQuestion',
    kind: 'question',
    status,
    input: {
      questions: [
        { header: 'Layout', question: 'Which layout do you want?', options: [], multiSelect: false },
        { header: 'Sizes', question: 'Which sizes?', options: [], multiSelect: true },
      ],
    },
  };
}

test('a call you answered says how many questions you answered, and one you skipped or stopped how many you skipped', () => {
  // Given
  const calls = [questionCall('done'), questionCall('failed'), questionCall('stopped')];

  // When
  const summaries = calls.map(QuestionCall.summaryOf);

  // Then
  assert.deepEqual(summaries, ['Answered 2 questions', 'Skipped 2 questions', 'Skipped 2 questions']);
});

test('a call saved with no questions an older app could read has none', () => {
  // Given
  const call: ToolStep = { ...questionCall('failed'), input: { questions: [] } };

  // When
  const questions = QuestionCall.questionsOf(call);

  // Then
  assert.deepEqual(questions, []);
});

test('an answer is read back without the "(Recommended)" of each option Claude recommended', () => {
  // Given
  const answer = 'Rows (Recommended), A list of my own';

  // When
  const shown = OptionLabel.answerShown(answer);

  // Then
  assert.equal(shown, 'Rows, A list of my own');
});

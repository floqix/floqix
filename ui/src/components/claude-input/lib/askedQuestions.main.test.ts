// Tests for how the questions Claude asks you are read, and your answers checked
// (askedQuestions.main.ts). The questions are written as claude 2.1.332 sent them,
// started with CLAUDE_CODE_QUESTION_PREVIEW_FORMAT=markdown. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AskedQuestions } from './askedQuestions.main.ts';

// What Claude called AskUserQuestion with: a question whose options have previews.
const INPUT = {
  questions: [
    {
      question: 'Which layout do you want?',
      header: 'Layout',
      options: [
        { label: 'Rows', description: 'Stack items one below another.', preview: '+------+\n| item |\n+------+' },
        { label: 'Grid', description: 'Arrange items side by side.' },
      ],
      multiSelect: false,
    },
  ],
};

test('the questions are read with their options and previews', () => {
  // Given
  const input = INPUT;

  // When
  const questions = AskedQuestions.of(input);

  // Then
  const expected = [
    {
      header: 'Layout',
      question: 'Which layout do you want?',
      options: [
        { label: 'Rows', description: 'Stack items one below another.', preview: '+------+\n| item |\n+------+' },
        { label: 'Grid', description: 'Arrange items side by side.' },
      ],
      multiSelect: false,
    },
  ];
  assert.deepEqual(questions, expected);
});

test('an option with no label is left out, and a question with no option left with it', () => {
  // Given
  const input = { questions: [{ question: 'Which?', header: 'Pick', options: [{ description: 'No label' }] }] };

  // When
  const questions = AskedQuestions.of(input);

  // Then
  assert.equal(questions, undefined);
});

test('answers with a text for each question are taken', () => {
  // Given
  const answers = { 'Which layout do you want?': 'Grid', 'Which sizes?': 'Small, Large' };

  // When
  const reply = AskedQuestions.replyOf(answers, undefined);

  // Then
  assert.deepEqual(reply, { answers });
});

test('answers that hold anything but text are turned down', () => {
  // Given
  const answers = { 'Which layout do you want?': 2 };

  // When
  const reply = AskedQuestions.replyOf(answers, undefined);

  // Then
  assert.equal(reply, undefined);
});

test('a reply of your own is taken in place of answers', () => {
  // Given
  const written = 'Neither, I want a list.';

  // When
  const reply = AskedQuestions.replyOf(undefined, written);

  // Then
  assert.deepEqual(reply, { reply: written });
});

test('a blank reply with no answers is turned down', () => {
  // Given
  const written = '   ';

  // When
  const reply = AskedQuestions.replyOf({}, written);

  // Then
  assert.equal(reply, undefined);
});

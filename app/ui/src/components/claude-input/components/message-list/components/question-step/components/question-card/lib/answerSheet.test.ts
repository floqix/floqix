// Tests for how a question card keeps your answers as you give them, and gives them to
// claude (answerSheet.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { AskedQuestion } from '../../../../../../../../../lib/bridge.ts';
import { AnswerSheet } from './answerSheet.ts';

// A question with an option Claude recommends, and one where you may pick more than one.
const QUESTIONS: AskedQuestion[] = [
  {
    header: 'Layout',
    question: 'Which layout do you want?',
    options: [
      { label: 'Rows (Recommended)', description: 'One under another.' },
      { label: 'Grid', description: 'Side by side.' },
    ],
    multiSelect: false,
  },
  {
    header: 'Sizes',
    question: 'Which sizes?',
    options: [
      { label: 'Small', description: 'Compact.' },
      { label: 'Large', description: 'Easier to read.' },
    ],
    multiSelect: true,
  },
];

test("a pick takes the place of the last where you may pick only one, and the answers name each question's option as Claude wrote it", () => {
  // Given
  const sheet = new AnswerSheet(QUESTIONS);
  sheet.pick(0, 'Grid');

  // When
  sheet.pick(0, 'Rows (Recommended)');

  // Then
  assert.deepEqual(sheet.answers(), { 'Which layout do you want?': 'Rows (Recommended)', 'Which sizes?': '' });
});

test('picks go beside each other where you may pick more than one, and picking one again deselects it', () => {
  // Given
  const sheet = new AnswerSheet(QUESTIONS);
  sheet.pick(1, 'Small');
  sheet.pick(1, 'Large');

  // When
  sheet.pick(1, 'Small');

  // Then
  assert.equal(sheet.answers()['Which sizes?'], 'Large');
});

test('an answer of your own goes after the picks, joined with them', () => {
  // Given
  const sheet = new AnswerSheet(QUESTIONS);
  sheet.pick(1, 'Small');
  sheet.pickOther(1);

  // When
  sheet.writeOther(1, '  Medium too ');

  // Then
  assert.equal(sheet.answers()['Which sizes?'], 'Small, Medium too');
});

test('Other with nothing typed is no answer yet', () => {
  // Given
  const sheet = new AnswerSheet(QUESTIONS);

  // When
  sheet.pickOther(0);

  // Then
  assert.equal(sheet.isAnswered(0), false);
});

test('picking Other takes the place of the option picked where you may pick only one', () => {
  // Given
  const sheet = new AnswerSheet(QUESTIONS);
  sheet.pick(0, 'Grid');
  sheet.pickOther(0);

  // When
  sheet.writeOther(0, 'A list');

  // Then
  assert.equal(sheet.answers()['Which layout do you want?'], 'A list');
});

test('going on from the last question stays there', () => {
  // Given
  const sheet = new AnswerSheet(QUESTIONS);
  sheet.showNext();

  // When
  sheet.showNext();

  // Then
  assert.equal(sheet.shown(), 1);
});

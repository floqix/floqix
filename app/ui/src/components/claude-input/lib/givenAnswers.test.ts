// Tests for your answers to what Claude waits on you for, on their way to claude or held
// until it's the session's turn to run (givenAnswers.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { PermissionAnswer, PermissionRequest, QuestionsAnswer, ToolStep } from '../../../lib/bridge.ts';
import type { HeldAnswer } from '../../../lib/interfaces/HeldAnswer.ts';
import type { MessageToQueue } from '../../../lib/interfaces/MessageToQueue.ts';
import { GivenAnswers } from './givenAnswers.ts';

const COMMAND: PermissionRequest = { id: 'command', tool: 'Bash', question: 'Allow this bash command?', subject: 'npm test' };
const EDIT: PermissionRequest = { id: 'edit', tool: 'Edit', question: 'Make this edit to a.ts?' };

const QUESTION: PermissionRequest = { id: 'question', tool: 'AskUserQuestion', question: 'Which bed?', toolUseId: 'asking' };
const ASKING: ToolStep = { id: 'asking', type: 'tool', tool: 'AskUserQuestion', kind: 'question', status: 'running', input: {} };
const READING: ToolStep = { id: 'reading', type: 'tool', tool: 'Read', kind: 'tool', status: 'done', input: {} };

const REPLY: MessageToQueue = { text: 'Use the first one', files: [], permissionMode: 'auto', pick: {} };

function allowing(request: PermissionRequest): HeldAnswer {
  const answer: PermissionAnswer = { runId: 'run', requestId: request.id, decision: 'allow' };
  return { answer };
}

function replying(request: PermissionRequest): HeldAnswer {
  const answer: QuestionsAnswer = { runId: 'run', requestId: request.id, reply: REPLY.text };
  return { answer, message: REPLY };
}

test('a request you answered no longer waits on you, whether its answer is held or on its way', () => {
  // Given
  const answers = new GivenAnswers().holding(allowing(COMMAND)).sending([EDIT.id]);

  // When
  const unanswered = answers.unanswered([COMMAND, EDIT]);

  // Then
  assert.deepEqual(unanswered, []);
});

test('the card of a request goes once its answer is held, and stays while an answer goes straight to claude', () => {
  // Given
  const answers = new GivenAnswers().holding(allowing(COMMAND)).sending([EDIT.id]);

  // When
  const asked = answers.toAsk([COMMAND, EDIT]);

  // Then
  assert.deepEqual(asked, [EDIT]);
});

test('an answer waits until claude has it', () => {
  // Given
  const held = new GivenAnswers().holding(allowing(COMMAND)).holding(allowing(EDIT));

  // When
  const waiting = held.taken(COMMAND.id).waiting([COMMAND, EDIT]);

  // Then
  assert.deepEqual(waiting, [allowing(EDIT)]);
});

test("an answer doesn't wait once claude has dropped its request", () => {
  // Given
  const answers = new GivenAnswers().holding(allowing(COMMAND));

  // When
  const waiting = answers.waiting([EDIT]);

  // Then
  assert.deepEqual(waiting, []);
});

test('questions whose answer is held show with it, as they will once Claude has it', () => {
  // Given
  const answer: QuestionsAnswer = { runId: 'run', requestId: QUESTION.id, answers: { 'Which bed?': 'By the gate' } };
  const answers = new GivenAnswers().holding({ answer });

  // When
  const steps = answers.inSteps([READING, ASKING], [QUESTION]);

  // Then
  assert.deepEqual(steps, [READING, { ...ASKING, status: 'done', answers: { 'Which bed?': 'By the gate' }, reply: undefined }]);
});

test('questions you answered in your own words show with them while the answer is held', () => {
  // Given
  const answers = new GivenAnswers().holding(replying(QUESTION));

  // When
  const steps = answers.inSteps([ASKING], [QUESTION]);

  // Then
  assert.deepEqual(steps, [{ ...ASKING, status: 'done', answers: undefined, reply: REPLY.text }]);
});

test('a call you allowed stays under way while the answer is held', () => {
  // Given
  const answers = new GivenAnswers().holding(allowing({ ...EDIT, toolUseId: ASKING.id }));

  // When
  const steps = answers.inSteps([ASKING], [{ ...EDIT, toolUseId: ASKING.id }]);

  // Then
  assert.deepEqual(steps, [ASKING]);
});

test('the chat keeps the answers held, but not those that claude has or that go straight to it', () => {
  // Given
  const answers = new GivenAnswers().holding(allowing(COMMAND)).holding(replying(EDIT)).sending([QUESTION.id]);

  // When
  const kept = answers.taken(COMMAND.id).toKeep();

  // Then
  assert.deepEqual(kept, [replying(EDIT)]);
});

test('an answer that could not go is yours to give again', () => {
  // Given
  const answers = new GivenAnswers().holding(allowing(COMMAND));

  // When
  const asked = answers.notSent(COMMAND.id, 'Claude is offline.').toAsk([COMMAND]);

  // Then
  assert.deepEqual(asked, [COMMAND]);
});

test("a request takes no other answer while one is on its way, and says why it couldn't go once it hasn't", () => {
  // Given
  const answers = new GivenAnswers().sending([COMMAND.id]);

  // When
  const each = [answers, answers.notSent(COMMAND.id, 'Claude is offline.')];

  // Then
  assert.deepEqual(
    each.map((given) => ({ onItsWay: given.isOnItsWay(COMMAND.id), error: given.errorOf(COMMAND.id) })),
    [
      { onItsWay: true, error: undefined },
      { onItsWay: false, error: 'Claude is offline.' },
    ],
  );
});

test("why an answer couldn't go is said until you answer again, or claude drops the request", () => {
  // Given
  const answers = new GivenAnswers().notSent(COMMAND.id, 'Claude is offline.').notSent(EDIT.id, 'Claude is offline.');

  // When
  const each = [answers.sending([COMMAND.id]), answers.holding(allowing(COMMAND)), answers.withoutGone([EDIT])];

  // Then
  assert.deepEqual(
    each.map((given) => [given.errorOf(COMMAND.id), given.errorOf(EDIT.id)]),
    each.map(() => [undefined, 'Claude is offline.']),
  );
});

test('what you wrote in a held answer is still there once claude has dropped the request, for the queue', () => {
  // Given
  const answers = new GivenAnswers().holding(replying(COMMAND)).holding(allowing(EDIT)).withoutGone([]);

  // When
  const written = [COMMAND, EDIT].map(({ id }) => answers.messageOf(id));

  // Then
  assert.deepEqual(written, [REPLY, undefined]);
});

test("what you wrote doesn't go to the queue as well once it's back in the text box", () => {
  // Given
  const answers = new GivenAnswers().holding(replying(COMMAND));

  // When
  const written = answers.withoutMessages().messageOf(COMMAND.id);

  // Then
  assert.equal(written, undefined);
});

test('an answer that goes straight to claude is on its way until its request has gone', () => {
  // Given
  const answers = new GivenAnswers().sending([COMMAND.id, EDIT.id]);

  // When
  const left = answers.withoutGone([EDIT]);

  // Then
  assert.deepEqual([COMMAND, EDIT].map(({ id }) => left.isOnItsWay(id)), [false, true]);
});

test('while claude waits on every request, the answers stay the same ones', () => {
  // Given
  const answers = new GivenAnswers().holding(allowing(COMMAND)).sending([EDIT.id]).notSent(EDIT.id, 'Claude is offline.');

  // When
  const left = answers.withoutGone([COMMAND, EDIT]);

  // Then
  assert.equal(left, answers);
});

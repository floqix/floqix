// Tests for the answers claude gets to its requests (permissionAnswers.main.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PermissionAnswers } from './permissionAnswers.main.ts';
import { SampleAsks } from './sampleAsks.main.ts';

test('a switch to Bypass Permissions that claude offers is never made by allowing the call for the session', () => {
  // Given
  const ask = SampleAsks.BYPASS;

  // When
  const answer = PermissionAnswers.answer(ask, 'allow-session');

  // Then
  assert.deepEqual(answer, { behavior: 'allow', updatedInput: SampleAsks.BYPASS.input ?? {} });
});

test('Allow lets the call go ahead as Claude made it', () => {
  // Given
  const ask = SampleAsks.RULED_EDIT;

  // When
  const answer = PermissionAnswers.answer(ask, 'allow');

  // Then
  assert.deepEqual(answer, { behavior: 'allow', updatedInput: SampleAsks.RULED_EDIT.input });
});

test('allowing from now on applies what claude offered', () => {
  // Given
  const ask = SampleAsks.COMMAND;

  // When
  const answer = PermissionAnswers.answer(ask, 'allow-always');

  // Then
  const expected = { behavior: 'allow', updatedInput: SampleAsks.COMMAND.input, updatedPermissions: SampleAsks.COMMAND.permission_suggestions };
  assert.deepEqual(answer, expected);
});

test('allowing from now on, when claude offered nothing, allows the call and only that', () => {
  // Given
  const ask = SampleAsks.RULED_EDIT;

  // When
  const answer = PermissionAnswers.answer(ask, 'allow-always');

  // Then
  const expected = { behavior: 'allow', updatedInput: SampleAsks.RULED_EDIT.input };
  assert.deepEqual(answer, expected);
});

test("allowing for the session applies claude's change for the session, when that's the way to", () => {
  // Given
  const ask = SampleAsks.MANUAL_EDIT;

  // When
  const answer = PermissionAnswers.answer(ask, 'allow-session');

  // Then
  const expected = { behavior: 'allow', updatedInput: SampleAsks.MANUAL_EDIT.input, updatedPermissions: SampleAsks.MANUAL_EDIT.permission_suggestions };
  assert.deepEqual(answer, expected);
});

test("allowing for the session applies none of claude's changes when the app allows the call itself", () => {
  // Given
  const ask = SampleAsks.COMMAND;

  // When
  const answer = PermissionAnswers.answer(ask, 'allow-session');

  // Then
  const expected = { behavior: 'allow', updatedInput: SampleAsks.COMMAND.input };
  assert.deepEqual(answer, expected);
});

test('Deny refuses the call and stops Claude, as No does in Claude Code', () => {
  // Given
  const ask = SampleAsks.RULED_EDIT;

  // When
  const answer = PermissionAnswers.answer(ask, 'deny');

  // Then
  // What it tells Claude is the next test's.
  const expected = { ...answer, behavior: 'deny', interrupt: true };
  assert.deepEqual(answer, expected);
});

test("Deny tells Claude you don't want to proceed", () => {
  // Given
  const ask = SampleAsks.RULED_EDIT;

  // When
  const answer = PermissionAnswers.answer(ask, 'deny');

  // Then
  assert.match('message' in answer ? String(answer.message) : '', /doesn't want to proceed/);
});

test('your answers go to claude as what the tool was called with, with the answers beside the questions', () => {
  // Given
  const answers = { 'Which layout do you want?': 'Grid', 'Which sizes?': 'Small, Large' };

  // When
  const answer = PermissionAnswers.answerQuestions(SampleAsks.QUESTION, { answers });

  // Then
  const expected = { behavior: 'allow', updatedInput: { questions: SampleAsks.QUESTIONS, answers } };
  assert.deepEqual(answer, expected);
});

test('a reply of your own goes to claude as the response, in place of answers', () => {
  // Given
  const reply = 'Neither, I want a list.';

  // When
  const answer = PermissionAnswers.answerQuestions(SampleAsks.QUESTION, { reply });

  // Then
  const expected = { behavior: 'allow', updatedInput: { questions: SampleAsks.QUESTIONS, answers: {}, response: reply } };
  assert.deepEqual(answer, expected);
});

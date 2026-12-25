// Tests for the answers claude gets to its requests (permissionAnswers.main.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PermissionAnswers } from './permissionAnswers.main.ts';
import { SampleAsks } from './sampleAsks.main.ts';

// The answer in a line claude reads (see permissionAnswer), taken apart. That each such
// line is one line, ended, is the last test's.
function parsed(line: string) {
  return JSON.parse(line);
}

test('a switch to Bypass Permissions that claude offers is never made by allowing the call for the session', () => {
  // Given
  const ask = SampleAsks.BYPASS;

  // When
  const answer = parsed(PermissionAnswers.answer('r23', ask, 'allow-session')).response.response;

  // Then
  assert.equal(answer.updatedPermissions, undefined);
});

test('Allow lets the call go ahead as Claude made it', () => {
  // Given
  const ask = SampleAsks.RULED_EDIT;

  // When
  const line = PermissionAnswers.answer('r1', ask, 'allow');

  // Then
  const expected = {
    type: 'control_response',
    response: { subtype: 'success', request_id: 'r1', response: { behavior: 'allow', updatedInput: SampleAsks.RULED_EDIT.input } },
  };
  assert.deepEqual(parsed(line), expected);
});

test('allowing from now on applies what claude offered', () => {
  // Given
  const ask = SampleAsks.COMMAND;

  // When
  const answer = parsed(PermissionAnswers.answer('r4', ask, 'allow-always')).response.response;

  // Then
  assert.deepEqual(answer.updatedPermissions, SampleAsks.COMMAND.permission_suggestions);
});

test('allowing from now on, when claude offered nothing, allows the call and only that', () => {
  // Given
  const ask = SampleAsks.RULED_EDIT;

  // When
  const answer = parsed(PermissionAnswers.answer('r1', ask, 'allow-always')).response.response;

  // Then
  const expected = { behavior: 'allow', updatedInput: SampleAsks.RULED_EDIT.input };
  assert.deepEqual(answer, expected);
});

test("allowing for the session applies claude's change for the session, when that's the way to", () => {
  // Given
  const ask = SampleAsks.MANUAL_EDIT;

  // When
  const answer = parsed(PermissionAnswers.answer('r2', ask, 'allow-session')).response.response;

  // Then
  assert.deepEqual(answer.updatedPermissions, SampleAsks.MANUAL_EDIT.permission_suggestions);
});

test("allowing for the session applies none of claude's changes when the app allows the call itself", () => {
  // Given
  const ask = SampleAsks.COMMAND;

  // When
  const answer = parsed(PermissionAnswers.answer('r4', ask, 'allow-session')).response.response;

  // Then
  const expected = { behavior: 'allow', updatedInput: SampleAsks.COMMAND.input };
  assert.deepEqual(answer, expected);
});

test('Deny refuses the call and stops Claude, as No does in Claude Code', () => {
  // Given
  const ask = SampleAsks.RULED_EDIT;

  // When
  const answer = parsed(PermissionAnswers.answer('r1', ask, 'deny')).response.response;

  // Then
  // What it tells Claude is the next test's.
  const expected = { behavior: 'deny', message: answer.message, interrupt: true };
  assert.deepEqual(answer, expected);
});

test("Deny tells Claude you don't want to proceed", () => {
  // Given
  const ask = SampleAsks.RULED_EDIT;

  // When
  const answer = parsed(PermissionAnswers.answer('r1', ask, 'deny')).response.response;

  // Then
  assert.match(answer.message, /doesn't want to proceed/);
});

test('your answers go to claude as what the tool was called with, with the answers beside the questions', () => {
  // Given
  const answers = { 'Which layout do you want?': 'Grid', 'Which sizes?': 'Small, Large' };

  // When
  const answer = parsed(PermissionAnswers.answerQuestions('q1', SampleAsks.QUESTION, { answers })).response.response;

  // Then
  const expected = { behavior: 'allow', updatedInput: { questions: SampleAsks.QUESTIONS, answers } };
  assert.deepEqual(answer, expected);
});

test('a reply of your own goes to claude as the response, in place of answers', () => {
  // Given
  const reply = 'Neither, I want a list.';

  // When
  const answer = parsed(PermissionAnswers.answerQuestions('q1', SampleAsks.QUESTION, { reply })).response.response;

  // Then
  const expected = { behavior: 'allow', updatedInput: { questions: SampleAsks.QUESTIONS, answers: {}, response: reply } };
  assert.deepEqual(answer, expected);
});

test('a request the app does not answer is refused, so claude does not wait on it', () => {
  // Given
  const subtype = 'request_user_dialog';

  // When
  const line = PermissionAnswers.refusal('d1', subtype);

  // Then
  const expected = {
    type: 'control_response',
    response: { subtype: 'error', request_id: 'd1', error: "The app doesn't answer request_user_dialog requests." },
  };
  assert.deepEqual(parsed(line), expected);
});

test('each line the app sends claude is one line, ended', () => {
  // Given
  const { BYPASS, COMMAND, MANUAL_EDIT, QUESTION, RULED_EDIT, RULED_EDIT_AGAIN } = SampleAsks;

  // When
  const lines = [
    PermissionAnswers.answer('r23', BYPASS, 'allow-session'),
    PermissionAnswers.answer('r1', RULED_EDIT, 'allow'),
    PermissionAnswers.answer('r4', COMMAND, 'allow-always'),
    PermissionAnswers.answer('r1', RULED_EDIT, 'allow-always'),
    PermissionAnswers.answer('r2', MANUAL_EDIT, 'allow-session'),
    PermissionAnswers.answer('r4', COMMAND, 'allow-session'),
    PermissionAnswers.allow('r15', RULED_EDIT_AGAIN),
    PermissionAnswers.answer('r1', RULED_EDIT, 'deny'),
    PermissionAnswers.answerQuestions('q1', QUESTION, { answers: { 'Which sizes?': 'Small' } }),
    PermissionAnswers.refusal('d1', 'request_user_dialog'),
  ];

  // Then
  assert.deepEqual(lines.filter((line) => !line.endsWith('\n')), []);
});

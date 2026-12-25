// Tests for the control requests the app makes of a chat's claude (controlRequests.main.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ClaudeCli } from '../../../lib/claude-cli/claudeCli.main.ts';
import { ControlRequests } from './controlRequests.main.ts';
import type { ControlResponse } from './interfaces/ControlResponse.main.ts';

// A claude that only keeps what the app writes to it, each line parsed.
class WrittenClaudeCli extends ClaudeCli {
  readonly written: { request_id: string; request: Record<string, unknown> }[] = [];

  write(text: string) {
    this.written.push(JSON.parse(text));
  }

  end() {}
}

// Control requests made of a claude that keeps what's written to it, with one request asked
// of it, and the answers that request has had.
function oneAsked() {
  const cli = new WrittenClaudeCli();
  const requests = new ControlRequests(cli);
  const answers: ControlResponse[] = [];
  requests.ask('mode', { subtype: 'set_permission_mode', mode: 'acceptEdits' }, (response) => answers.push(response));
  return { cli, requests, answers, id: cli.written[0].request_id };
}

test('a request goes to claude as a control request with an ID of its kind', () => {
  // Given
  const cli = new WrittenClaudeCli();
  const requests = new ControlRequests(cli);

  // When
  requests.ask('output', { subtype: 'get_task_output', task_id: 'b1' }, () => {});

  // Then
  assert.match(cli.written[0].request_id, /^output-[0-9a-f-]{36}$/);
});

test("claude's answer goes to what waits on its request", () => {
  // Given
  const { requests, answers, id } = oneAsked();

  // When
  requests.answered({ subtype: 'success', request_id: id });

  // Then
  assert.deepEqual(answers, [{ subtype: 'success', request_id: id }]);
});

test('a second answer to the same request goes nowhere', () => {
  // Given
  const { requests, answers, id } = oneAsked();
  requests.answered({ subtype: 'success', request_id: id });

  // When
  requests.answered({ subtype: 'error', request_id: id, error: 'again' });

  // Then
  assert.deepEqual(answers, [{ subtype: 'success', request_id: id }]);
});

test('an answer to another request is left alone', () => {
  // Given
  const { requests, answers } = oneAsked();

  // When
  requests.answered({ subtype: 'success', request_id: 'settings' });

  // Then
  assert.deepEqual(answers, []);
});

test('once claude has ended, what waits on an answer gets an error', () => {
  // Given
  const { requests, answers } = oneAsked();

  // When
  requests.end();

  // Then
  assert.deepEqual(answers, [{ subtype: 'error', error: 'claude exited.' }]);
});

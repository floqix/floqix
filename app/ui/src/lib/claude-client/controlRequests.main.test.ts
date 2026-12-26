// Tests for the requests the app makes of a claude (controlRequests.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ControlRequests } from './controlRequests.main.ts';

// What the tests read of a request as it goes to claude.
type Written = { type: string; request_id: string; request: object };

// Requests made of a claude that keeps what's written to it (written), with one asked of it, by
// its ID, and claude's answer to it, once there is one.
function oneAsked() {
  const written: Written[] = [];
  // What ControlRequests writes, which the tests only read.
  const requests = new ControlRequests((message) => written.push(message as Written));
  const answer = requests.ask({ subtype: 'set_permission_mode', mode: 'acceptEdits' });
  return { written, requests, answer, id: written[0].request_id };
}

test('a request goes to claude as a control request', () => {
  // Given
  const request = { subtype: 'set_permission_mode', mode: 'acceptEdits' };

  // When
  const { written, id } = oneAsked();

  // Then
  assert.deepEqual(written, [{ type: 'control_request', request_id: id, request }]);
});

test("a request's ID says its kind, and is its own", () => {
  // Given
  const { written, requests, id } = oneAsked();

  // When
  void requests.ask({ subtype: 'set_permission_mode', mode: 'plan' });

  // Then
  const ids = [id, written[1].request_id];
  assert.deepEqual([ids.every((each) => /^set_permission_mode-[0-9a-f-]{36}$/.test(each)), new Set(ids).size], [true, 2]);
});

test("claude's answer goes to what waits on its request", async () => {
  // Given
  const { requests, answer, id } = oneAsked();

  // When
  requests.answered({ subtype: 'success', request_id: id });

  // Then
  assert.deepEqual(await answer, { subtype: 'success', request_id: id });
});

test('a second answer to the same request goes nowhere', async () => {
  // Given
  const { requests, answer, id } = oneAsked();
  requests.answered({ subtype: 'success', request_id: id });

  // When
  requests.answered({ subtype: 'error', request_id: id, error: 'again' });

  // Then
  assert.deepEqual(await answer, { subtype: 'success', request_id: id });
});

test('an answer to another request is left alone', async () => {
  // Given
  const { requests, answer, id } = oneAsked();

  // When
  requests.answered({ subtype: 'error', request_id: 'another', error: 'not this one' });
  requests.answered({ subtype: 'success', request_id: id });

  // Then
  assert.deepEqual(await answer, { subtype: 'success', request_id: id });
});

test('once claude has ended, what waits on an answer gets an error', async () => {
  // Given
  const { requests, answer } = oneAsked();

  // When
  requests.end();

  // Then
  assert.deepEqual(await answer, { subtype: 'error', error: 'claude exited.' });
});

test('what is asked once claude has ended gets an error at once, and goes nowhere', async () => {
  // Given
  const { written, requests } = oneAsked();
  requests.end();

  // When
  const answer = await requests.ask({ subtype: 'mcp_status' });

  // Then
  assert.deepEqual({ answer, written: written.length }, { answer: { subtype: 'error', error: 'claude exited.' }, written: 1 });
});

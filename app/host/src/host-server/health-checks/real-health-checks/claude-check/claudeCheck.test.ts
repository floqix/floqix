import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockClaudeCli } from '../../../claude-cli/mock-claude-cli/mockClaudeCli.ts';
import { RealClaudeCli } from '../../../claude-cli/realClaudeCli.ts';
import { AuthStatus } from '../authStatus.ts';
import { ClaudeCheck } from './claudeCheck.ts';
import { ListeningServer } from './listeningServer.ts';

// The check of a claude that says authStatus of its sign-in, or without that, that it isn't
// signed in.
function checkOf(authStatus?: string) {
  return new ClaudeCheck(new AuthStatus(new MockClaudeCli(authStatus)));
}

test('passes when claude is signed in and the server it uses can be reached', async (t) => {
  // Given
  const server = await ListeningServer.start();
  t.after(() => server.close());

  // When
  const results = await checkOf(`Anthropic base URL: ${server.url()}`).run();

  // Then
  assert.deepEqual(results, [{ check: 'claude-code' }, { check: 'sign-in' }, { check: 'api', hostname: '127.0.0.1' }]);
});

test('fails when Claude Code isn’t installed, with nothing to say of the rest', async () => {
  // Given
  const check = new ClaudeCheck(new AuthStatus(new RealClaudeCli('a-claude-that-is-not-there')));

  // When
  const results = await check.run();

  // Then
  assert.deepEqual(results, [{ check: 'claude-code', problem: 'not-installed', why: "Claude Code isn't installed" }]);
});

test('fails when claude doesn’t answer', async () => {
  // Given
  const check = new ClaudeCheck(new AuthStatus(new MockClaudeCli('Login method: Claude Max account'), 1));

  // When
  const results = await check.run();

  // Then
  assert.deepEqual(results, [{ check: 'claude-code', problem: 'not-working', why: "claude didn't say within 0.001 s whether it's signed in" }]);
});

test('fails when claude isn’t signed in, before it can say which server it uses', async () => {
  // Given
  const check = checkOf();

  // When
  const results = await check.run();

  // Then
  assert.deepEqual(results, [{ check: 'claude-code' }, { check: 'sign-in', problem: 'signed-out', why: "claude isn't signed in" }]);
});

test('fails when the server that claude uses can’t be reached', async () => {
  // Given
  // Nothing listens at port 1.
  const check = checkOf('Anthropic base URL: http://127.0.0.1:1');

  // When
  const results = await check.run();

  // Then
  const api = { check: 'api', hostname: '127.0.0.1', problem: 'no-connection', why: "couldn't connect to 127.0.0.1: ECONNREFUSED" };
  assert.deepEqual(results, [{ check: 'claude-code' }, { check: 'sign-in' }, api]);
});

test('has no server to try with another provider, whose servers claude doesn’t name', async () => {
  // Given
  const check = checkOf('API provider: AWS Bedrock');

  // When
  const results = await check.run();

  // Then
  assert.deepEqual(results, [{ check: 'claude-code' }, { check: 'sign-in' }]);
});

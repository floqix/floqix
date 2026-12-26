import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockClaudeCli } from '../../claude-cli/mock-claude-cli/mockClaudeCli.ts';
import { AuthStatus } from './authStatus.ts';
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
  const problems = await checkOf(`Anthropic base URL: ${server.url()}`).problems();

  // Then
  assert.deepEqual(problems, []);
});

test('fails when claude isn’t signed in', async () => {
  // Given
  const check = checkOf();

  // When
  const problems = await check.problems();

  // Then
  assert.deepEqual(problems, [{ check: 'claude', why: "claude isn't signed in" }]);
});

test('fails when the server that claude uses can’t be reached', async () => {
  // Given
  // Nothing listens at port 1.
  const check = checkOf('Anthropic base URL: http://127.0.0.1:1');

  // When
  const problems = await check.problems();

  // Then
  assert.deepEqual(problems, [{ check: 'claude', why: "couldn't connect to 127.0.0.1: ECONNREFUSED" }]);
});

test('passes with another provider, whose servers claude doesn’t name', async () => {
  // Given
  const check = checkOf('API provider: AWS Bedrock');

  // When
  const problems = await check.problems();

  // Then
  assert.deepEqual(problems, []);
});

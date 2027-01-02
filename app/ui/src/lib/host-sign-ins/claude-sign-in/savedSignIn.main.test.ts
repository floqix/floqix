// Whether Anthropic accepts a SavedSignIn, on a mock host whose claude answers for its plan's
// usage as the real one does (see MockClaudeUsage).
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { TestHostClient } from '../../host-clients/host-client/testHostClient.main.ts';
import type { MockHost } from '../../mock-host-server/interfaces/MockHost.main.ts';
import { MockClaudeAccount } from '../../mockClaudeAccount.main.ts';
import { MockHostServer } from '../../mock-host-server/mockHostServer.main.ts';
import { SavedSignIn } from './savedSignIn.main.ts';

// The app's client of host, once the app has connected to it, which closes once the test is
// done. server is the host server there.
async function clientOf(t: TestContext, host: MockHost, server = new MockHostServer(host)) {
  const client = new TestHostClient(async () => server);
  t.after(() => client.close());
  await client.connected();
  return client;
}

test('Anthropic accepts a sign-in that works', async (t) => {
  // Given
  const client = await clientOf(t, { account: MockClaudeAccount.signedIn() });

  // When
  const accepted = await new SavedSignIn(client).isAccepted();

  // Then
  assert.equal(accepted, true);
});

test("a sign-in that Anthropic has rejected isn't accepted", async (t) => {
  // Given
  const account = MockClaudeAccount.signedIn();
  account.reject();
  const client = await clientOf(t, { account });

  // When
  const accepted = await new SavedSignIn(client).isAccepted();

  // Then
  assert.equal(accepted, false);
});

test("a sign-in isn't accepted when claude there can't reach Anthropic", async (t) => {
  // Given
  const client = await clientOf(t, { account: MockClaudeAccount.signedIn(), noInternet: true });

  // When
  const accepted = await new SavedSignIn(client).isAccepted();

  // Then
  assert.equal(accepted, false);
});

test("a sign-in isn't accepted when Claude Code isn't installed there", async (t) => {
  // Given
  const client = await clientOf(t, { account: MockClaudeAccount.signedIn(), install: async () => {} });

  // When
  const accepted = await new SavedSignIn(client).isAccepted();

  // Then
  assert.equal(accepted, false);
});

test('lets claude finish there as the app quits, as it could be renewing the sign-in', async (t) => {
  // Given
  const host: MockHost = { account: MockClaudeAccount.signedIn() };
  const server = new MockHostServer(host);
  let requests = '';
  server.stdin.on('data', (chunk: string) => (requests += chunk));
  const client = await clientOf(t, host, server);
  void new SavedSignIn(client).isAccepted();

  // When
  await client.quit();

  // Then
  assert.doesNotMatch(requests, /"method":"kill"/);
});

test("a sign-in isn't accepted when claude hasn't answered in time", async (t) => {
  // Given
  const client = await clientOf(t, { account: MockClaudeAccount.signedIn() });
  t.mock.timers.enable({ apis: ['setTimeout'] });

  // When
  const accepted = new SavedSignIn(client).isAccepted();
  t.mock.timers.tick(10_000);

  // Then
  assert.equal(await accepted, false);
});

// SignInVerification, on a mock host whose claude answers for its plan's usage as the real one
// does (see MockClaudeUsage).
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { HostConnection } from '../../host-clients/host-client/host-connection/hostConnection.main.ts';
import { HostProcessNames } from '../../host-clients/host-client/hostProcessNames.main.ts';
import { HostServerConnection } from '../../hostServerConnection.main.ts';
import type { MockHost } from '../../interfaces/MockHost.main.ts';
import { MockAccount } from '../../mockAccount.main.ts';
import { MockHostServer } from '../../mock-host-server/mockHostServer.main.ts';
import { SignInVerification } from './signInVerification.main.ts';

// The app's connection to host, once it's made, which closes once the test is done. server is
// the host server there.
async function connectionTo(t: TestContext, host: MockHost, server = new MockHostServer(host)) {
  const open = () => HostServerConnection.open(server, 'container');
  const connection = new HostConnection({ id: 1, name: 'build-box', address: 'build-box', reach: 'localhost' }, open, new HostProcessNames('0123abcd'));
  t.after(() => connection.close());
  connection.connect();
  await connection.untilConnected();
  return connection;
}

test('Anthropic accepts a sign-in that works', async (t) => {
  // Given
  const connection = await connectionTo(t, { account: MockAccount.signedIn() });

  // When
  const accepted = await SignInVerification.isAccepted(connection);

  // Then
  assert.equal(accepted, true);
});

test("a sign-in that Anthropic has rejected isn't accepted", async (t) => {
  // Given
  const account = MockAccount.signedIn();
  account.reject();
  const connection = await connectionTo(t, { account });

  // When
  const accepted = await SignInVerification.isAccepted(connection);

  // Then
  assert.equal(accepted, false);
});

test("a sign-in isn't accepted when claude there can't reach Anthropic", async (t) => {
  // Given
  const connection = await connectionTo(t, { account: MockAccount.signedIn(), noInternet: true });

  // When
  const accepted = await SignInVerification.isAccepted(connection);

  // Then
  assert.equal(accepted, false);
});

test("a sign-in isn't accepted when Claude Code isn't installed there", async (t) => {
  // Given
  const connection = await connectionTo(t, { account: MockAccount.signedIn(), install: async () => {} });

  // When
  const accepted = await SignInVerification.isAccepted(connection);

  // Then
  assert.equal(accepted, false);
});

test('lets claude finish there as the app quits, as it could be renewing the sign-in', async (t) => {
  // Given
  const host: MockHost = { account: MockAccount.signedIn() };
  const server = new MockHostServer(host);
  let requests = '';
  server.stdin.on('data', (chunk: string) => (requests += chunk));
  const connection = await connectionTo(t, host, server);
  void SignInVerification.isAccepted(connection);

  // When
  await connection.quit();

  // Then
  assert.doesNotMatch(requests, /"method":"kill"/);
});

test("a sign-in isn't accepted when claude hasn't answered in time", async (t) => {
  // Given
  const connection = await connectionTo(t, { account: MockAccount.signedIn() });
  t.mock.timers.enable({ apis: ['setTimeout'] });

  // When
  const accepted = SignInVerification.isAccepted(connection);
  t.mock.timers.tick(10_000);

  // Then
  assert.equal(await accepted, false);
});

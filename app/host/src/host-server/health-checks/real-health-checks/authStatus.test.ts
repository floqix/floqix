import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockClaudeCli } from '../../../claude-cli/mock-claude-cli/mockClaudeCli.ts';
import { RealClaudeCli } from '../../../claude-cli/realClaudeCli.ts';
import { AuthStatus } from './authStatus.ts';

test('gives what claude says of its sign-in', async () => {
  // Given
  const status = new AuthStatus(new MockClaudeCli('Login method: Claude Max account\nEmail: someone@example.com'));

  // When
  const said = await status.read();

  // Then
  assert.equal(said, 'Login method: Claude Max account\nEmail: someone@example.com\n');
});

test('gives nothing when claude isn’t signed in', async () => {
  // Given
  const status = new AuthStatus(new MockClaudeCli());

  // When
  const said = await status.read();

  // Then
  assert.equal(said, undefined);
});

test('rejects when claude exits some other way than it should', async () => {
  // Given
  const status = new AuthStatus(new MockClaudeCli());
  // Node, as a claude: it does what its environment has it import, and ends before it gets to its
  // arguments.
  const given = { program: process.execPath, env: { ...process.env, NODE_OPTIONS: '--import=data:text/javascript,process.exit(3)' } };

  // When
  const reading = status.read(given);

  // Then
  await assert.rejects(reading, { message: 'claude exited with code 3' });
});

test('rejects when claude isn’t installed', async () => {
  // Given
  const status = new AuthStatus(new RealClaudeCli('a-claude-that-is-not-there'));

  // When
  const reading = status.read();

  // Then
  await assert.rejects(reading, /ENOENT/);
});

test('asks the claude that the app gives, in the environment it gives', async () => {
  // Given
  const status = new AuthStatus(new MockClaudeCli());
  // Node, as a claude: it does what its environment has it import, and ends before it gets to its
  // arguments.
  const given = { program: process.execPath, env: { ...process.env, NODE_OPTIONS: '--import=data:text/javascript,console.log(process.env.SIGN_IN);process.exit(0)', SIGN_IN: 'given' } };

  // When
  const said = await status.read(given);

  // Then
  assert.equal(said, 'given\n');
});

test('has claude send no telemetry', async () => {
  // Given
  const status = new AuthStatus(new MockClaudeCli());
  const given = { program: process.execPath, env: { ...process.env, NODE_OPTIONS: '--import=data:text/javascript,console.log(process.env.DISABLE_TELEMETRY);process.exit(0)' } };

  // When
  const said = await status.read(given);

  // Then
  assert.equal(said, '1\n');
});

test('starts claude once for all who ask while it runs', async (t) => {
  // Given
  const claude = new MockClaudeCli('Login method: Claude Max account');
  const start = t.mock.method(claude, 'start');
  const status = new AuthStatus(claude);

  // When
  await Promise.all([status.read(), status.read()]);

  // Then
  assert.equal(start.mock.callCount(), 1);
});

test('waits for claude only so long', async () => {
  // Given
  const status = new AuthStatus(new MockClaudeCli('Login method: Claude Max account'), 1);

  // When
  const reading = status.read();

  // Then
  await assert.rejects(reading, { message: "claude didn't say within 0.001 s whether it's signed in" });
});

test('starts no other claude while one it no longer waits for still runs', async (t) => {
  // Given
  const claude = new MockClaudeCli('Login method: Claude Max account');
  const start = t.mock.method(claude, 'start');
  const status = new AuthStatus(claude, 1);

  // When
  await Promise.allSettled([status.read()]);
  await Promise.allSettled([status.read()]);

  // Then
  assert.equal(start.mock.callCount(), 1);
});

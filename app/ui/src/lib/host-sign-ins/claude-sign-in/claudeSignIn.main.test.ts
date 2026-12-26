// ClaudeSignIn, on a mock host whose claude signs in as the real one does (see
// MockHostServer), with the test as the browser: it goes to the OAuth callback that
// claude's page would redirect it to once you've signed in there. Some start without Claude
// Code, as a new container does, with an installer that goes as the test says (install).
import assert from 'node:assert/strict';
import { once } from 'node:events';
import fs from 'node:fs';
import net, { type AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { setImmediate } from 'node:timers/promises';
import { Testing } from '../../../../../host/src/testing.ts';
import type { Host, SignInState } from '../../bridge.ts';
import { HostConnection } from '../../host-clients/host-client/host-connection/hostConnection.main.ts';
import { HostProcessNames } from '../../host-clients/host-client/hostProcessNames.main.ts';
import { HostServerConnection } from '../../hostServerConnection.main.ts';
import type { MockHost } from '../../interfaces/MockHost.main.ts';
import { MockAccount } from '../../mockAccount.main.ts';
import { MockHostServer } from '../../mock-host-server/mockHostServer.main.ts';
import { RefusedSignIns } from '../../refusedSignIns.main.ts';
import { ClaudeSignIn } from './claudeSignIn.main.ts';

const HOST: Host = { id: 1, name: 'build-box', address: 'build-box', reach: 'localhost' };
const NAMES = new HostProcessNames('0123abcd');

// A program that listens at a port on localhost, which it lets go of once the test is done,
// and the port.
async function listener(t: TestContext) {
  const server = net.createServer();
  t.after(() => server.close());
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  // A server that listens at a port has an address object, never a path or null.
  return { server, port: (server.address() as AddressInfo).port };
}

// A port on localhost that nothing listens at.
async function freePort(t: TestContext) {
  const { server, port } = await listener(t);
  server.close();
  await once(server, 'close');
  return port;
}

// The hosts where Claude's sign-in was refused in a chat, none yet, kept in a folder of the
// test's own, which is deleted once the test is done.
function refusedSignIns(t: TestContext) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-refused-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  return new RefusedSignIns(folder);
}

// Signing Claude in on a mock host (options says how it differs from one that's just been
// set up), with the pages it opened and each state it told, all ended once the test is
// done. refused has the hosts where the sign-in was refused in a chat before.
async function signInOn(t: TestContext, options: Partial<MockHost> = {}, refused = refusedSignIns(t)) {
  const host: MockHost = { account: new MockAccount(), port: options.port ?? (await freePort(t)), ...options };
  const servers: MockHostServer[] = [];
  const open = () => {
    const server = new MockHostServer(host);
    servers.push(server);
    return HostServerConnection.open(server, 'container');
  };
  const connection = new HostConnection(HOST, open, NAMES);
  t.after(() => connection.close());
  connection.connect();
  const opened: string[] = [];
  const states: SignInState[] = [];
  const signIn = new ClaudeSignIn(connection, refused, (url) => opened.push(url), (state) => states.push(state));
  t.after(() => signIn.stop());
  return { host, servers, opened, states, signIn };
}

// Waits until the sign-in has got to step.
function reaches(signIn: ClaudeSignIn, step: SignInState['step']) {
  return Testing.waitFor(() => signIn.state().step === step);
}

// Goes to the OAuth callback of claude's page (page), as the page redirects the browser
// once you've signed in there, with state in place of the page's own, if given, and gives
// the response, without going on to where that redirects it.
function goToCallback(page: string, state?: string) {
  const { searchParams } = new URL(page);
  const callback = new URL(searchParams.get('redirect_uri') ?? '');
  callback.search = new URLSearchParams({ code: 'one-time', state: state ?? searchParams.get('state') ?? '' }).toString();
  return fetch(callback, { redirect: 'manual' });
}

test("asks claude on the host whether it's signed in", async (t) => {
  // Given
  const { signIn } = await signInOn(t);

  // When
  signIn.check();
  await Testing.waitFor(() => signIn.state().step !== 'checking');

  // Then
  assert.deepEqual(signIn.state(), { step: 'signed-out' });
});

test('says which account Claude is signed in with on the host', async (t) => {
  // Given
  const account = new MockAccount();
  account.signIn();
  const { signIn } = await signInOn(t, { account });

  // When
  signIn.check();
  await Testing.waitFor(() => signIn.state().step !== 'checking');

  // Then
  assert.deepEqual(signIn.state(), { step: 'signed-in', account: MockAccount.EMAIL });
});

test('says that Claude is signed out once Anthropic has rejected its sign-in, though claude still says otherwise', async (t) => {
  // Given
  const account = MockAccount.signedIn();
  account.reject();
  const { signIn } = await signInOn(t, { account });

  // When
  signIn.check();
  await Testing.waitFor(() => signIn.state().step !== 'checking');

  // Then
  assert.deepEqual(signIn.state(), { step: 'signed-out' });
});

test("takes claude's word that it's signed in while it can't reach Anthropic", async (t) => {
  // Given
  const { signIn } = await signInOn(t, { account: MockAccount.signedIn(), noInternet: true });

  // When
  signIn.check();
  await Testing.waitFor(() => signIn.state().step !== 'checking');

  // Then
  assert.deepEqual(signIn.state(), { step: 'signed-in', account: MockAccount.EMAIL });
});

test("counts Claude as signed out where its sign-in was refused in a chat, while Anthropic can't be asked about it", async (t) => {
  // Given
  const refused = refusedSignIns(t);
  refused.add(HOST.id);
  const { signIn } = await signInOn(t, { account: MockAccount.signedIn(), noInternet: true }, refused);

  // When
  signIn.check();
  await Testing.waitFor(() => signIn.state().step !== 'checking');

  // Then
  assert.deepEqual(signIn.state(), { step: 'signed-out' });
});

test('says that Claude is signed in once Anthropic accepts a sign-in that was refused in a chat', async (t) => {
  // Given
  const refused = refusedSignIns(t);
  refused.add(HOST.id);
  const { signIn } = await signInOn(t, { account: MockAccount.signedIn() }, refused);

  // When
  signIn.check();
  await Testing.waitFor(() => signIn.state().step !== 'checking');

  // Then
  assert.deepEqual(signIn.state(), { step: 'signed-in', account: MockAccount.EMAIL });
});

test('forgets that a chat was refused once Anthropic accepts the sign-in', async (t) => {
  // Given
  const refused = refusedSignIns(t);
  refused.add(HOST.id);
  const { signIn } = await signInOn(t, { account: MockAccount.signedIn() }, refused);

  // When
  signIn.check();
  await Testing.waitFor(() => signIn.state().step !== 'checking');

  // Then
  assert.equal(refused.has(HOST.id), false);
});

test('says at once that Claude is signed out when a chat finds that it is', async (t) => {
  // Given
  const { signIn } = await signInOn(t);

  // When
  signIn.signedOut();

  // Then
  assert.deepEqual(signIn.state(), { step: 'signed-out' });
});

test('says that Claude is signed in once it answers in a chat, though nothing has asked yet', async (t) => {
  // Given
  const { signIn } = await signInOn(t);

  // When
  signIn.works();

  // Then
  assert.deepEqual(signIn.state(), { step: 'signed-in' });
});

test('says that Claude is signed in once it answers in a chat again', async (t) => {
  // Given
  const { signIn } = await signInOn(t);
  signIn.signedOut();

  // When
  signIn.works();

  // Then
  assert.deepEqual(signIn.state(), { step: 'signed-in' });
});

test('a new sign-in counts, though the one before was refused in a chat', async (t) => {
  // Given
  const refused = refusedSignIns(t);
  refused.add(HOST.id);
  const { signIn } = await signInOn(t, { account: MockAccount.signedIn(), noInternet: true }, refused);
  signIn.signIn('code');
  await reaches(signIn, 'code');

  // When
  signIn.giveCode('whole#code');
  await reaches(signIn, 'signed-in');

  // Then
  assert.deepEqual(signIn.state(), { step: 'signed-in', account: MockAccount.EMAIL });
});

test("tries at once to reach a host the app can't reach, to ask whether Claude is signed in there", async (t) => {
  // Given
  const attempts: Promise<never>[] = [];
  const open = () => {
    const attempt = Promise.reject(new Error('Nothing answered.'));
    attempts.push(attempt);
    return attempt;
  };
  const connection = new HostConnection(HOST, open, NAMES);
  t.after(() => connection.close());
  connection.connect();
  await setImmediate();
  const signIn = new ClaudeSignIn(connection, refusedSignIns(t), () => {}, () => {});

  // When
  signIn.check();

  // Then
  assert.equal(attempts.length, 2);
});

test("installs Claude Code where there's none, then asks whether Claude is signed in", async (t) => {
  // Given
  const { states, signIn } = await signInOn(t, { install: async () => {} });

  // When
  signIn.install();
  await reaches(signIn, 'signed-out');

  // Then
  assert.deepEqual(states, [
    { step: 'checking' },
    { step: 'installing', stage: 'installer' },
    { step: 'installing', stage: 'claude-code' },
    { step: 'installing', stage: 'set-up' },
    { step: 'signed-out' },
  ]);
});

test('installs nothing where Claude Code is installed already', async (t) => {
  // Given
  const { states, signIn } = await signInOn(t);

  // When
  signIn.install();
  await reaches(signIn, 'signed-out');

  // Then
  assert.deepEqual(states, [{ step: 'checking' }, { step: 'signed-out' }]);
});

test('Claude is signed in as soon as Claude Code is installed, where its sign-in was kept', async (t) => {
  // Given
  const account = new MockAccount();
  account.signIn();
  const { signIn } = await signInOn(t, { account, install: async () => {} });

  // When
  signIn.install();
  await reaches(signIn, 'signed-in');

  // Then
  assert.deepEqual(signIn.state(), { step: 'signed-in', account: MockAccount.EMAIL });
});

test("says why Claude Code couldn't be installed", async (t) => {
  // Given
  const { signIn } = await signInOn(t, { install: () => Promise.reject(new Error('curl: (22) The requested URL returned error: 503')) });

  // When
  signIn.install();
  await reaches(signIn, 'not-installed');

  // Then
  const problem = "Couldn't install Claude Code there: curl: (22) The requested URL returned error: 503";
  assert.deepEqual(signIn.state(), { step: 'not-installed', problem, failedAt: 'claude-code' });
});

test('installs Claude Code once when asked twice', async (t) => {
  // Given
  const installs: string[] = [];
  const { signIn } = await signInOn(t, { install: async () => void installs.push('Claude Code') });

  // When
  await Promise.all([signIn.install(), signIn.install()]);

  // Then
  assert.deepEqual(installs, ['Claude Code']);
});

test('starts installing at once in a chat that has found no Claude Code there', async (t) => {
  // Given
  const { states, signIn } = await signInOn(t, { install: async () => {} });
  signIn.notInstalled();

  // When
  await signIn.install();

  // Then
  assert.deepEqual(states, [
    { step: 'not-installed' },
    { step: 'installing', stage: 'installer' },
    { step: 'installing', stage: 'claude-code' },
    { step: 'installing', stage: 'set-up' },
    { step: 'signed-out' },
  ]);
});

test('neither a chat that finds no Claude Code nor a press to sign in changes an install under way', async (t) => {
  // Given
  const { signIn } = await signInOn(t, { install: () => new Promise(() => {}) });
  signIn.install();
  await reaches(signIn, 'installing');

  // When
  signIn.notInstalled();
  signIn.signIn('browser');

  // Then
  assert.equal(signIn.state().step, 'installing');
});

test('an install stopped on the way leaves Claude Code not installed', async (t) => {
  // Given
  const { signIn } = await signInOn(t, { install: () => new Promise(() => {}) });
  const installing = signIn.install();
  await reaches(signIn, 'installing');

  // When
  signIn.stop();
  await installing;

  // Then
  assert.deepEqual(signIn.state(), { step: 'not-installed' });
});

test('says that Claude Code is missing when it turns out to be as you sign in', async (t) => {
  // Given
  const { signIn } = await signInOn(t, { install: async () => {} });

  // When
  signIn.signIn('browser');
  await reaches(signIn, 'not-installed');

  // Then
  assert.deepEqual(signIn.state(), { step: 'not-installed' });
});

test('signs Claude in on the host once the browser comes back from its page', async (t) => {
  // Given
  const { opened, states, signIn } = await signInOn(t);
  signIn.signIn('browser');
  await reaches(signIn, 'browser');

  // When
  await goToCallback(opened[0]);
  await reaches(signIn, 'signed-in');

  // Then
  const steps = states.map((state) => state.step);
  assert.deepEqual([...new Set(steps)], ['opening', 'browser', 'finishing', 'signed-in']);
});

test('opens the page once when you press twice before it has come', async (t) => {
  // Given
  const { opened, signIn } = await signInOn(t);

  // When
  signIn.signIn('browser');
  signIn.signIn('browser');
  await reaches(signIn, 'browser');

  // Then
  assert.equal(opened.length, 1);
});

test("the browser goes on to Anthropic's page that says you've signed in", async (t) => {
  // Given
  const { opened, signIn } = await signInOn(t);
  signIn.signIn('browser');
  await reaches(signIn, 'browser');

  // When
  const answer = await goToCallback(opened[0]);

  // Then
  assert.equal(answer.headers.get('location'), 'https://platform.claude.com/oauth/code/success?app=claude-code');
});

test("a callback that doesn't come from claude's page signs no one in", async (t) => {
  // Given
  const { host, opened, signIn } = await signInOn(t);
  signIn.signIn('browser');
  await reaches(signIn, 'browser');

  // When
  const answer = await goToCallback(opened[0], 'made-up');

  // Then
  const came = { status: answer.status, signedIn: host.account.isSignedIn(), state: signIn.state() };
  assert.deepEqual(came, { status: 404, signedIn: false, state: { step: 'browser' } });
});

test("answers a request for a URL it can't parse as any other that isn't from claude's page", async (t) => {
  // Given
  const port = await freePort(t);
  const { signIn } = await signInOn(t, { port });
  signIn.signIn('browser');
  await reaches(signIn, 'browser');

  // When
  const answer = await fetch(`http://localhost:${port}//`);

  // Then
  assert.equal(answer.status, 404);
});

test("the browser is told to try again while the app can't reach the host", async (t) => {
  // Given
  const { servers, opened, signIn } = await signInOn(t);
  signIn.signIn('browser');
  await reaches(signIn, 'browser');
  servers[0].kill();

  // When
  const answer = await goToCallback(opened[0]);

  // Then
  const came = { status: answer.status, says: await answer.text(), state: signIn.state() };
  const says = "Floqix couldn't reach Claude there to finish signing it in. Once it's connected again, reload this page.";
  assert.deepEqual(came, { status: 502, says, state: { step: 'browser' } });
});

test('signs Claude in with the code its page shows', async (t) => {
  // Given
  const { signIn } = await signInOn(t);
  signIn.signIn('code');
  await reaches(signIn, 'code');

  // When
  signIn.giveCode('whole\n#code ');
  await reaches(signIn, 'signed-in');

  // Then
  assert.deepEqual(signIn.state(), { step: 'signed-in', account: MockAccount.EMAIL });
});

test("says what's wrong with a code that isn't whole, and waits for another", async (t) => {
  // Given
  const { signIn } = await signInOn(t);
  signIn.signIn('code');
  await reaches(signIn, 'code');

  // When
  signIn.giveCode('half');
  await reaches(signIn, 'code');

  // Then
  assert.deepEqual(signIn.state(), { step: 'code', problem: "That doesn't look like the full code. Copy all of it, including the # in the middle." });
});

test("says why once claude turns a code away, which ends its sign-in", async (t) => {
  // Given
  const { signIn } = await signInOn(t);
  signIn.signIn('code');
  await reaches(signIn, 'code');

  // When
  signIn.giveCode('wrong#code');
  await reaches(signIn, 'signed-out');

  // Then
  const problem =
    "That code wasn't accepted. It may be incomplete, expired, already used, or from an earlier sign-in attempt. Sign in again to get a new code.";
  assert.deepEqual(signIn.state(), { step: 'signed-out', problem });
});

test("takes a code when another program has the callback's port", async (t) => {
  // Given
  const { port } = await listener(t);
  const { opened, signIn } = await signInOn(t, { port });

  // When
  signIn.signIn('browser');
  await reaches(signIn, 'code');

  // Then
  assert.deepEqual(opened.map((url) => new URL(url).hostname), ['claude.ai']);
});

test('takes a code from a container from before the browser could come back to it', async (t) => {
  // Given
  const { opened, signIn } = await signInOn(t, { old: true });

  // When
  signIn.signIn('browser');
  await reaches(signIn, 'code');

  // Then
  assert.deepEqual(opened.map((url) => new URL(url).hostname), ['claude.ai']);
});

test("opens no page that isn't one of Anthropic's", async (t) => {
  // Given
  const { opened, signIn } = await signInOn(t, { page: 'https://claude.example.com/sign-in' });

  // When
  signIn.signIn('browser');
  await reaches(signIn, 'signed-out');

  // Then
  const problem = "The app didn't open the page to sign in on, as it isn't one of Anthropic's.";
  assert.deepEqual({ opened, state: signIn.state() }, { opened: [], state: { step: 'signed-out', problem } });
});

test('opens the same page again when asked again', async (t) => {
  // Given
  const { opened, signIn } = await signInOn(t);
  signIn.signIn('browser');
  await reaches(signIn, 'browser');

  // When
  signIn.signIn('browser');
  await Testing.waitFor(() => opened.length === 2);

  // Then
  assert.equal(opened[1], opened[0]);
});

test('takes a code instead, when you ask while it waits for the browser', async (t) => {
  // Given
  const { opened, signIn } = await signInOn(t);
  signIn.signIn('browser');
  await reaches(signIn, 'browser');

  // When
  signIn.signIn('code');
  await reaches(signIn, 'code');

  // Then
  assert.deepEqual(opened.map((url) => new URL(url).hostname), ['claude.com', 'claude.ai']);
});

test('waits for no callback when you ask for a code before its page has come', async (t) => {
  // Given
  const port = await freePort(t);
  const { signIn } = await signInOn(t, { port });

  // When
  signIn.signIn('browser');
  signIn.signIn('code');
  await reaches(signIn, 'code');

  // Then
  await assert.rejects(fetch(`http://localhost:${port}/callback`));
});

test("the browser finds nothing to come back to once you've stopped signing in", async (t) => {
  // Given
  const { opened, signIn } = await signInOn(t);
  signIn.signIn('browser');
  await reaches(signIn, 'browser');
  signIn.stop();

  // When
  const coming = goToCallback(opened[0]);

  // Then
  await assert.rejects(coming);
});

test('a chat that Claude answers in leaves a sign-in under way as it is', async (t) => {
  // Given
  const { signIn } = await signInOn(t);
  signIn.signIn('browser');
  await reaches(signIn, 'browser');

  // When
  signIn.works();

  // Then
  assert.deepEqual(signIn.state(), { step: 'browser' });
});

test('a chat that finds Claude signed out leaves a sign-in under way as it is', async (t) => {
  // Given
  const { signIn } = await signInOn(t);
  signIn.signIn('browser');
  await reaches(signIn, 'browser');

  // When
  signIn.signedOut();

  // Then
  assert.deepEqual(signIn.state(), { step: 'browser' });
});

// Tests for setting up a Linux host (linuxSetup.main.ts), on a mock of one (ScriptedHost),
// with a clock that moves on whenever the setup waits, so that a wait of seconds takes no
// time. npm test runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { setImmediate } from 'node:timers/promises';
import type { LinuxSetupState, LinuxSetupStepId, LinuxSetupStepState } from '../../../../../../../../../../lib/bridge.ts';
import { HostFiles } from '../hostFiles.main.ts';
import { SetupFailure } from '../setupFailure.main.ts';
import { LinuxSetup } from './linuxSetup.main.ts';
import { LoginPace } from './loginPace.main.ts';
import { ScriptedHost } from './scriptedHost.main.ts';

const REQUEST = { address: 'build-box', port: 22, code: ScriptedHost.CODE };

// A setup of host, whose command the user has copied, unless copied says not, with scripts
// that hold only their names, which keeps what it told.
class TestSetup {
  // How far the clock moves on each time the setup waits, and at most in all, so that one
  // that never ends fails its test rather than goes on, in ms.
  private static readonly TICK_MS = 500;
  private static readonly MOST_MS = 600_000;

  readonly told: LinuxSetupState[] = [];
  readonly setup: LinuxSetup;
  private readonly t: TestContext;

  constructor(t: TestContext, host: ScriptedHost, copied = true) {
    this.t = t;
    t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-host-'));
    t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
    fs.mkdirSync(path.join(folder, 'linux'));
    fs.mkdirSync(path.join(folder, 'src'));
    fs.writeFileSync(path.join(folder, 'package.json'), '{}');
    for (const name of ['setup', ...Object.keys(host.prints)]) fs.writeFileSync(path.join(folder, 'linux', `${name}.sh`), name);
    this.setup = new LinuxSetup(REQUEST, host, new HostFiles(folder), new LoginPace(), (state) => this.told.push(state));
    if (copied) this.setup.commandMayHaveRun('soon');
  }

  // Runs it to its end.
  run() {
    return this.moveClock(this.setup.run());
  }

  // Runs it until the step named id is in state.
  runUntil(id: LinuxSetupStepId, state: LinuxSetupStepState) {
    return this.moveClock(this.setup.run(), () => this.lastTold(id)?.state === state);
  }

  // Runs it for ms, or to its end, if that comes first, and then stops it.
  async runFor(ms: number) {
    const until = Date.now() + ms;
    await this.moveClock(this.setup.run(), () => Date.now() >= until);
    this.setup.stop();
  }

  // Tries the step that failed again, and runs it to its end.
  retry() {
    return this.moveClock(this.setup.retry());
  }

  // The step named id, as it was told last.
  step(id: LinuxSetupStepId) {
    const step = this.lastTold(id);
    if (!step) throw new Error(`${id} was never told.`);
    return step;
  }

  // Where each step had got to when it told last, in the order they run.
  states() {
    return this.told.at(-1)?.steps.map((step) => step.state);
  }

  private lastTold(id: LinuxSetupStepId) {
    return this.told.at(-1)?.steps.find((step) => step.id === id);
  }

  // Moves the clock on until running has ended, or isOver says so.
  private async moveClock(running: Promise<void>, isOver = () => false) {
    let hasEnded = false;
    void running.finally(() => {
      hasEnded = true;
    });
    const deadline = Date.now() + TestSetup.MOST_MS;
    while (!hasEnded && !isOver()) {
      if (Date.now() >= deadline) throw new Error('The setup never ended.');
      this.t.mock.timers.tick(TestSetup.TICK_MS);
      await setImmediate();
    }
  }
}

test('a new host is reached, verified and trusted, and gets what it needs to run Claude, in that order', async (t) => {
  // Given
  const host = new ScriptedHost();
  const testSetup = new TestSetup(t, host);

  // When
  await testSetup.run();

  // Then
  assert.deepEqual(host.asked, ['probe', 'pairing', 'trust', 'system', 'node', 'server', 'claude', 'service']);
});

test('each step of a new host ends done', async (t) => {
  // Given
  const testSetup = new TestSetup(t, new ScriptedHost());

  // When
  await testSetup.run();

  // Then
  assert.deepEqual(testSetup.states(), ['done', 'done', 'done', 'done', 'done', 'done', 'done']);
});

test('the host can be added once its server responds, with how to reach it and the user Claude runs as', async (t) => {
  // Given
  const testSetup = new TestSetup(t, new ScriptedHost());

  // When
  await testSetup.run();

  // Then
  const hosts = testSetup.told.map((state) => ({ service: state.steps.find((step) => step.id === 'service')?.state, host: state.host }));
  assert.deepEqual(
    hosts.find((each) => each.host !== null),
    { service: 'done', host: { reach: ScriptedHost.REACH, user: 'dev' } },
  );
});

test("a host with another command's pairing code isn't trusted until this command has run there too", async (t) => {
  // Given
  const host = new ScriptedHost();
  host.prints.pairing = ['floqix: code 00000000000000000000000000000000\nfloqix: user dev\n', `floqix: code ${ScriptedHost.CODE}\nfloqix: user dev\n`];
  const testSetup = new TestSetup(t, host);

  // When
  await testSetup.run();

  // Then
  assert.deepEqual(host.asked.slice(0, 5), ['probe', 'pairing', 'pairing', 'trust', 'system']);
});

test('a host that refuses the app is asked again until the command has run there', async (t) => {
  // Given
  const host = new ScriptedHost();
  host.prints.pairing = ['unauthorized', 'unauthorized', ...host.prints.pairing];
  const testSetup = new TestSetup(t, host);

  // When
  await testSetup.run();

  // Then
  assert.deepEqual(host.asked.slice(0, 6), ['probe', 'pairing', 'pairing', 'pairing', 'trust', 'system']);
});

test("a host that responds isn't logged in to before the command was copied, and says it waits for that", async (t) => {
  // Given
  const host = new ScriptedHost();
  const testSetup = new TestSetup(t, host, false);

  // When
  await testSetup.runFor(300_000);

  // Then
  assert.deepEqual([host.asked, testSetup.step('verify').waitsForCommand], [['probe'], true]);
});

test('a host the app has set up before is logged in to at once, without its command copied', async (t) => {
  // Given
  const host = new ScriptedHost();
  host.known = true;
  const testSetup = new TestSetup(t, host, false);

  // When
  await testSetup.run();

  // Then
  assert.equal(testSetup.step('verify').state, 'done');
});

test("a host that accepts no more connections before the app has logged in is tried again, saying why", async (t) => {
  // Given
  const host = new ScriptedHost();
  host.prints.pairing = ['refused'];
  const testSetup = new TestSetup(t, host);

  // When
  await testSetup.runFor(60_000);

  // Then
  assert.deepEqual([testSetup.step('verify').state, testSetup.step('verify').problem], ['running', 'The host refused the connection.']);
});

test("the time the user takes to run the command isn't the setup's", async (t) => {
  // Given
  const host = new ScriptedHost();
  const testSetup = new TestSetup(t, host);

  // When
  await testSetup.run();

  // Then
  const { started, ended } = testSetup.step('reach');
  assert.deepEqual([started, ended], [testSetup.step('verify').started, testSetup.step('verify').started]);
});

test('a host the app trusts from an earlier setup needs no new pairing code', async (t) => {
  // Given
  const host = new ScriptedHost();
  host.trusted = true;
  host.prints.pairing = ['floqix: code 00000000000000000000000000000000\nfloqix: user dev\n'];
  const testSetup = new TestSetup(t, host);

  // When
  await testSetup.run();

  // Then
  assert.equal(testSetup.step('verify').state, 'found');
});

test("a host that doesn't respond is tried until it does, saying what may be wrong in the meantime", async (t) => {
  // Given
  const host = new ScriptedHost();
  host.probes = ['unresolved', 'no-response', 'no-response', 'refused', 'open'];
  const testSetup = new TestSetup(t, host);

  // When
  await testSetup.run();

  // Then
  const expected = [
    { kind: 'note', text: 'Connecting to build-box on port 22' },
    { kind: 'error', text: "Couldn't resolve the hostname build-box. Check the address." },
    { kind: 'error', text: "build-box didn't respond on port 22. Check that the host is on, and that no firewall blocks the port." },
    { kind: 'error', text: 'build-box refused the connection on port 22. Check that its SSH server is running and listens on that port.' },
  ];
  assert.deepEqual(testSetup.step('reach').output, expected);
});

test('a step that fails says why, and the ones after it wait', async (t) => {
  // Given
  const host = new ScriptedHost();
  host.prints.claude = ['failed: curl: (6) Could not resolve host: claude.ai'];
  const testSetup = new TestSetup(t, host);

  // When
  await testSetup.run();

  // Then
  assert.deepEqual(
    [testSetup.step('claude').problem, testSetup.step('service').state],
    ['curl: (6) Could not resolve host: claude.ai', 'pending'],
  );
});

test('Try again runs the step that failed again, and goes on from it', async (t) => {
  // Given
  const host = new ScriptedHost();
  host.prints.claude = ['failed: curl: (6) Could not resolve host: claude.ai', 'floqix: version 2.1.353\n'];
  const testSetup = new TestSetup(t, host);
  await testSetup.run();
  host.asked.length = 0;

  // When
  await testSetup.retry();

  // Then
  assert.deepEqual(host.asked, ['claude', 'service']);
});

test('a host that accepts no more connections is tried again half a minute later, saying so in the meantime', async (t) => {
  // Given
  const host = new ScriptedHost();
  host.prints.node = ['refused', 'floqix$ curl node\n'];
  const testSetup = new TestSetup(t, host);

  // When
  await testSetup.run();

  // Then
  const expected = [
    { kind: 'error', text: 'build-box accepts no more connections for now, as a firewall that limits them does. Trying again in 30 seconds.' },
    { kind: 'command', text: 'curl node' },
  ];
  assert.deepEqual(testSetup.step('node').output, expected);
});

test('a host that still accepts no connections half a minute later stops the setup', async (t) => {
  // Given
  const host = new ScriptedHost();
  host.prints.node = ['refused'];
  const testSetup = new TestSetup(t, host);

  // When
  await testSetup.run();

  // Then
  assert.equal(testSetup.step('node').problem, 'The host refused the connection.');
});

test('a host server whose files are new restarts when no claude runs on it', async (t) => {
  // Given
  const host = new ScriptedHost();
  host.prints.server = ['Wrote 2 files\nfloqix: outdated\n'];
  host.claudes = [0];
  const testSetup = new TestSetup(t, host);

  // When
  await testSetup.run();

  // Then
  assert.match(host.scripts.find((script) => script.name === 'service')?.command ?? '', /action='restart'/);
});

test('a host server that started before its files were installed restarts, though an earlier setup installed them', async (t) => {
  // Given
  const host = new ScriptedHost();
  host.prints.server = ['floqix: found\nfloqix: outdated\n'];
  host.claudes = [0];
  const testSetup = new TestSetup(t, host);

  // When
  await testSetup.run();

  // Then
  assert.match(host.scripts.find((script) => script.name === 'service')?.command ?? '', /action='restart'/);
});

test('a host server that runs the files it was installed with keeps running', async (t) => {
  // Given
  const host = new ScriptedHost();
  host.prints.server = ['floqix: found\n'];
  host.claudes = [0];
  const testSetup = new TestSetup(t, host);

  // When
  await testSetup.run();

  // Then
  assert.match(host.scripts.find((script) => script.name === 'service')?.command ?? '', /action='start'/);
});

test('a host server that a claude runs on keeps running, though its files are new', async (t) => {
  // Given
  const host = new ScriptedHost();
  host.prints.server = ['Wrote 2 files\nfloqix: outdated\n'];
  host.claudes = [1];
  const testSetup = new TestSetup(t, host);

  // When
  await testSetup.run();

  // Then
  assert.match(host.scripts.find((script) => script.name === 'service')?.command ?? '', /action='start'/);
});

test("a connection lost while the app asks what runs on the host server stops the setup, and leaves the server as it is", async (t) => {
  // Given
  const host = new ScriptedHost();
  host.claudes = [new SetupFailure('The connection was lost.')];
  const testSetup = new TestSetup(t, host);

  // When
  await testSetup.run();

  // Then
  assert.deepEqual([testSetup.step('service').problem, host.asked.at(-1)], ['The connection was lost.', 'claude']);
});

test("a host server that doesn't respond within half a minute stops the setup, with the end of its log", async (t) => {
  // Given
  const host = new ScriptedHost();
  host.claudes = [null];
  const testSetup = new TestSetup(t, host);

  // When
  await testSetup.run();

  // Then
  const expected = [
    { kind: 'command', text: 'systemctl --user restart floqix.service' },
    { kind: 'output', text: 'The end of the log' },
    { kind: 'error', text: "The host server started on build-box, but doesn't respond." },
  ];
  assert.deepEqual(testSetup.step('service').output, expected);
});

test('a setup that was stopped says nothing more', async (t) => {
  // Given
  const host = new ScriptedHost();
  host.probes = ['no-response'];
  const testSetup = new TestSetup(t, host);
  await testSetup.runUntil('reach', 'running');
  const told = testSetup.told.length;

  // When
  testSetup.setup.stop();
  await setImmediate();

  // Then
  assert.equal(testSetup.told.length, told);
});

test('what the page sends is taken only when it names a host and a code', () => {
  // Given
  const { code } = REQUEST;
  const sent = [
    { address: ' build-box ', port: 22, code },
    { address: '-oProxyCommand=x', port: 22, code },
    { address: 'build-box', port: 0, code },
    { address: 'build-box', port: 22, code: `${code}'` },
    { address: 'build-box', port: '22', code },
    null,
  ];

  // When
  const requests = sent.map(LinuxSetup.requestOf);

  // Then
  assert.deepEqual(requests, [REQUEST, null, null, null, null, null]);
});

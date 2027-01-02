// Tests for setting a host up at the address you give Add a container or Add a host, or at the
// one Reconnect has (hostSetupRun.ts), with a main process that only records what it's asked
// for. npm test runs them.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import type { Host } from '../../../../lib/bridge.ts';
import { HostSetupRun } from './hostSetupRun.ts';
import { RecordingSetupBridge } from './recordingSetupBridge.ts';

// How long after the last key the run acts on an address, and on a folder, in ms.
const TYPED_MS = 400;
const MOUNT_TYPED_MS = 1000;

const REMOTE_REACH = 'claude@build-box:2222 ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGpUuZ1uGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0cWz9X';

// A container and an SSH host that the app has already.
const CONTAINER: Host = { id: 1, name: 'build-box', address: 'build-box', reach: REMOTE_REACH.replace(':2222', ':2200') };
const SSH_HOST: Host = { id: 2, name: 'build-box', address: 'build-box', reach: REMOTE_REACH, linux: { user: 'dev', port: 2222 } };

// A run under way for the test t, that adds a host of the kind given, or reconnects to known,
// beside the app's others, and the main process it asks, with the clock moved by hand.
function startRun(t: TestContext, kind = 'container', known?: Host, others?: Host[]) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const bridge = new RecordingSetupBridge();
  const run = new HostSetupRun(bridge, kind, known, others);
  t.after(run.begin());
  return { run, bridge };
}

test("at the local machine's address, the app starts the container itself", (t) => {
  // Given
  const { run, bridge } = startRun(t);

  // When
  run.changeAddress('localhost');
  t.mock.timers.tick(TYPED_MS);

  // Then
  assert.deepEqual(bridge.started, [{ local: {} }]);
});

test("at any other address, it looks for the container that the command starts there, with the command's code", (t) => {
  // Given
  const { run, bridge } = startRun(t);

  // When
  run.changeAddress('192.168.1.20');
  t.mock.timers.tick(TYPED_MS);

  // Then
  assert.deepEqual(bridge.started, [{ kind: 'container', address: '192.168.1.20', port: 2222, code: run.code() }]);
});

test("at the local machine's address on a port you give, it looks for a container there too, as one may be at the end of an SSH tunnel", (t) => {
  // Given
  const { run, bridge } = startRun(t);
  run.changeAddress('localhost');

  // When
  run.changePort('2223');
  t.mock.timers.tick(TYPED_MS);

  // Then
  assert.deepEqual(bridge.started, [{ kind: 'container', address: 'localhost', port: 2223, code: run.code() }]);
});

test('it starts nothing for the parts of an address, only once you stop typing', (t) => {
  // Given
  const { run, bridge } = startRun(t);

  // When
  for (const typed of ['1', '127.0', '127.0.0.1', '127.0.0.10']) {
    run.changeAddress(typed);
    t.mock.timers.tick(TYPED_MS - 1);
  }
  t.mock.timers.tick(1);

  // Then
  assert.deepEqual(bridge.started, [{ kind: 'container', address: '127.0.0.10', port: 2222, code: run.code() }]);
});

test('a change of address stops the setup under way at the one before', (t) => {
  // Given
  const { run, bridge } = startRun(t);
  run.changeAddress('localhost');
  t.mock.timers.tick(TYPED_MS);

  // When
  run.changeAddress('build-box');

  // Then
  assert.deepEqual(bridge.stopped, [0]);
});

test("what a setup says once the address has changed is passed over, as it's of another host", (t) => {
  // Given
  const { run, bridge } = startRun(t);
  run.changeAddress('localhost');
  t.mock.timers.tick(TYPED_MS);
  run.changeAddress('build-box');
  t.mock.timers.tick(TYPED_MS);

  // When
  bridge.tellLocal(0, { step: 'connected', reach: 'localhost' });

  // Then
  const expected = {
    kind: 'container',
    address: 'build-box',
    port: '2222',
    mount: '',
    problem: undefined,
    mountProblem: undefined,
    localSetup: undefined,
    remoteSetup: { step: 'look', found: 'looking' },
    overdue: false,
  };
  assert.deepEqual(run.host(), expected);
});

test('the container on the local machine is reached as localhost, once the app has connected to it', (t) => {
  // Given
  const { run, bridge } = startRun(t);
  run.changeAddress('127.0.0.1');
  t.mock.timers.tick(TYPED_MS);

  // When
  bridge.tellLocal(0, { step: 'connected', reach: 'localhost' });

  // Then
  assert.deepEqual(run.reached(), { reach: 'localhost', mount: '' });
});

test('a container on a remote host is reached by the line it was paired with, once the app has connected to it', (t) => {
  // Given
  const { run, bridge } = startRun(t);
  run.changeAddress('build-box');
  t.mock.timers.tick(TYPED_MS);

  // When
  bridge.tellRemote(0, { step: 'connected', reach: REMOTE_REACH, user: 'claude' });

  // Then
  assert.deepEqual(run.reached(), { reach: REMOTE_REACH });
});

test("an SSH host at the local machine's address takes the command too, as one may be there, such as WSL", (t) => {
  // Given
  const { run, bridge } = startRun(t, 'ssh-host');

  // When
  run.changeAddress('localhost');
  t.mock.timers.tick(TYPED_MS);

  // Then
  assert.deepEqual(bridge.started, [{ kind: 'ssh-host', address: 'localhost', port: 2222, code: run.code() }]);
});

test('an SSH host is kept with the user Claude runs as there, and its port, once the app has connected to it', (t) => {
  // Given
  const { run, bridge } = startRun(t, 'ssh-host');
  run.changeAddress('build-box');
  t.mock.timers.tick(TYPED_MS);

  // When
  bridge.tellRemote(0, { step: 'connected', reach: REMOTE_REACH, user: 'dev' });

  // Then
  assert.deepEqual(run.reached(), { reach: REMOTE_REACH, linux: { user: 'dev', port: 2222 } });
});

test('a host the app has already is looked for at once, where it was, with the line that reached it', (t) => {
  // Given
  const { run, bridge } = startRun(t, 'container', CONTAINER);

  // When
  t.mock.timers.tick(0);

  // Then
  assert.deepEqual(bridge.started, [{ kind: 'container', address: 'build-box', port: 2200, code: run.code(), reach: CONTAINER.reach }]);
});

test('the container on the local machine is started again at once, when the app has it already', (t) => {
  // Given
  const { bridge } = startRun(t, 'container', { id: 3, name: 'localhost', address: 'localhost', reach: 'localhost' });

  // When
  t.mock.timers.tick(0);

  // Then
  assert.deepEqual(bridge.started, [{ local: {} }]);
});

test('a host the app has already is looked for where it has moved to, with the line that reached it before', (t) => {
  // Given
  const { run, bridge } = startRun(t, 'ssh-host', SSH_HOST);

  // When
  run.changeAddress('10.0.4.12');
  t.mock.timers.tick(TYPED_MS);

  // Then
  assert.deepEqual(bridge.started, [{ kind: 'ssh-host', address: '10.0.4.12', port: 2222, code: run.code(), reach: REMOTE_REACH }]);
});

test('an SSH host that the app reached through the SSH server of its own is looked for on the usual port, where the command sets one up', (t) => {
  // Given
  const reach = REMOTE_REACH.replace(':2222', ':22');
  const { run, bridge } = startRun(t, 'ssh-host', { ...SSH_HOST, reach, linux: { user: 'dev', port: 22 } });

  // When
  t.mock.timers.tick(0);

  // Then
  assert.deepEqual(bridge.started, [{ kind: 'ssh-host', address: 'build-box', port: 2222, code: run.code(), reach }]);
});

test("a host the app has already takes the command once the app couldn't connect to it by itself, and from then on", (t) => {
  // Given
  const { run, bridge } = startRun(t, 'container', CONTAINER);
  t.mock.timers.tick(0);
  const states = [{ step: 'look', found: 'looking' }, { step: 'pair' }, { step: 'look', found: 'no-answer' }, { step: 'pair' }] as const;

  // When
  const takes = states.map((state) => {
    bridge.tellRemote(0, state);
    return run.takesCommand();
  });

  // Then
  assert.deepEqual(takes, [false, false, true, true]);
});

test('a new host takes the command from the start', (t) => {
  // Given
  const { run } = startRun(t);

  // When
  const takes = run.takesCommand();

  // Then
  assert.equal(takes, true);
});

test('an SSH host keeps the user Claude runs as there, when the app connects to it as it did before', (t) => {
  // Given
  const { run, bridge } = startRun(t, 'ssh-host', SSH_HOST);
  t.mock.timers.tick(0);

  // When
  bridge.tellRemote(0, { step: 'connected', reach: REMOTE_REACH });

  // Then
  assert.deepEqual(run.reached(), { reach: REMOTE_REACH, linux: { user: 'dev', port: 2222 } });
});

test('the address of another host of the app is refused, as the two would end each other’s sessions there', (t) => {
  // Given
  const other: Host = { id: 4, name: 'gpu-01', address: 'gpu-01', reach: REMOTE_REACH.replace('build-box', 'gpu-01') };
  const { run, bridge } = startRun(t, 'container', CONTAINER, [other]);
  run.changeAddress('gpu-01');

  // When
  run.changePort('2222');
  t.mock.timers.tick(TYPED_MS);

  // Then
  const problem = { onPort: false, text: 'The app already has gpu-01 at this address and port.' };
  assert.deepEqual({ started: bridge.started, problem: run.host().problem }, { started: [], problem });
});

test('a port that only root can listen on is refused for an SSH host, where the SSH server runs as you', (t) => {
  // Given
  const { run, bridge } = startRun(t, 'ssh-host');
  run.changeAddress('build-box');

  // When
  run.changePort('22');
  t.mock.timers.tick(TYPED_MS);

  // Then
  const problem = { onPort: true, text: 'The port must be a number from 1024 to 65535, as only root can listen on a lower one.' };
  assert.deepEqual({ started: bridge.started, problem: run.host().problem }, { started: [], problem });
});

test('the folder to mount goes to the container on the local machine, once you stop typing its path', (t) => {
  // Given
  const { run, bridge } = startRun(t);
  run.changeAddress('localhost');

  // When
  for (const typed of ['/srv', '/srv/code', '/srv/code/']) {
    run.changeMount(typed);
    t.mock.timers.tick(MOUNT_TYPED_MS - 1);
  }
  t.mock.timers.tick(1);

  // Then
  assert.deepEqual(bridge.started, [{ local: { mount: '/srv/code' } }]);
});

test("a folder's path has to be absolute, and nothing starts until it is", (t) => {
  // Given
  const { run, bridge } = startRun(t);
  run.changeAddress('localhost');

  // When
  run.changeMount('code/garden');
  t.mock.timers.tick(MOUNT_TYPED_MS);

  // Then
  const { localSetup, mountProblem } = run.host();
  const expected = { started: [], localSetup: { step: 'idle' }, mountProblem: 'Give the absolute path to the folder, starting with / or a drive, such as C:\\.' };
  assert.deepEqual({ started: bridge.started, localSetup, mountProblem }, expected);
});

test("a path that a shell would read as more than itself can't go in the command, but is mounted on the local machine, where there's none", (t) => {
  // Given
  const { run, bridge } = startRun(t);
  run.changeMount('/srv/$code');

  // When
  for (const address of ['build-box', 'localhost']) {
    run.changeAddress(address);
    t.mock.timers.tick(TYPED_MS);
  }

  // Then
  assert.deepEqual(bridge.started, [{ local: { mount: '/srv/$code' } }]);
});

test('the command has a code of its own for each folder, so the app pairs only with a container that has it mounted', (t) => {
  // Given
  const { run } = startRun(t);

  // When
  const [none, code, data, codeAgain] = ['', '/srv/code', '/srv/data', '/srv/code'].map((mount) => {
    run.changeMount(mount);
    return run.code();
  });

  // Then
  assert.deepEqual({ differ: new Set([none, code, data]).size, again: codeAgain }, { differ: 3, again: code });
});

test('a container that the app has already takes the command for another folder, and is no longer reached as it was', (t) => {
  // Given
  const { run, bridge } = startRun(t, 'container', { ...CONTAINER, mount: '/srv/data' });
  t.mock.timers.tick(0);
  const tookIt = run.takesCommand();

  // When
  run.changeMount('/srv/code');
  t.mock.timers.tick(MOUNT_TYPED_MS);

  // Then
  const expected = { tookIt: false, takesIt: true, asked: { kind: 'container', address: 'build-box', port: 2200, code: run.code() } };
  assert.deepEqual({ tookIt, takesIt: run.takesCommand(), asked: bridge.started.at(-1) }, expected);
});

test('a container whose folder you clear is to have none mounted any more', (t) => {
  // Given
  const { run } = startRun(t, 'container', { ...CONTAINER, mount: '/srv/data' });

  // When
  run.changeMount('');

  // Then
  assert.equal(run.mount(), '');
});

test('a container that never had a folder is left as it is, when you give none', (t) => {
  // Given
  const { run } = startRun(t, 'container', CONTAINER);

  // When
  run.changeMount(' ');

  // Then
  assert.equal(run.mount(), undefined);
});

test('the container on the local machine says which folder it has mounted, which then shows', (t) => {
  // Given
  const { run, bridge } = startRun(t);
  run.changeAddress('localhost');
  t.mock.timers.tick(TYPED_MS);

  // When
  bridge.tellLocal(0, { step: 'connected', reach: 'localhost', mount: '/srv/data' });

  // Then
  assert.deepEqual({ shown: run.host().mount, reached: run.reached() }, { shown: '/srv/data', reached: { reach: 'localhost', mount: '/srv/data' } });
});

test('a container on a remote host is kept with the folder its command mounted', (t) => {
  // Given
  const { run, bridge } = startRun(t);
  run.changeAddress('build-box');
  run.changeMount('/srv/code');
  t.mock.timers.tick(MOUNT_TYPED_MS);

  // When
  bridge.tellRemote(0, { step: 'connected', reach: REMOTE_REACH });

  // Then
  assert.deepEqual(run.reached(), { reach: REMOTE_REACH, mount: '/srv/code' });
});

test('a container that has just had a folder mounted is kept without one, once the app has connected to it again without', (t) => {
  // Given
  const { run, bridge } = startRun(t);
  run.changeAddress('build-box');
  run.changeMount('/srv/code');
  t.mock.timers.tick(MOUNT_TYPED_MS);
  bridge.tellRemote(0, { step: 'connected', reach: REMOTE_REACH });

  // When
  run.changeMount('');
  t.mock.timers.tick(MOUNT_TYPED_MS);
  bridge.tellRemote(1, { step: 'connected', reach: REMOTE_REACH });

  // Then
  assert.deepEqual(run.reached(), { reach: REMOTE_REACH, mount: '' });
});

test('a folder typed and cleared again leaves a new container on a remote host connected as it was', (t) => {
  // Given
  const { run, bridge } = startRun(t);
  run.changeAddress('build-box');
  t.mock.timers.tick(TYPED_MS);
  bridge.tellRemote(0, { step: 'connected', reach: REMOTE_REACH });

  // When
  for (const typed of ['/srv', '']) run.changeMount(typed);
  t.mock.timers.tick(MOUNT_TYPED_MS);

  // Then
  assert.deepEqual(bridge.started.at(-1), { kind: 'container', address: 'build-box', port: 2222, code: run.code(), reach: REMOTE_REACH });
});

test('the container on the local machine is recreated once you say that it may be', (t) => {
  // Given
  const { run, bridge } = startRun(t);
  run.changeAddress('localhost');
  run.changeMount('/srv/code');
  t.mock.timers.tick(MOUNT_TYPED_MS);
  bridge.tellLocal(0, { step: 'recreate', mount: '/srv/code' });

  // When
  run.recreate();
  t.mock.timers.tick(0);

  // Then
  assert.deepEqual(bridge.started, [{ local: { mount: '/srv/code' } }, { local: { mount: '/srv/code', recreate: true } }]);
});

test('a container that you said may be recreated with one folder is not for another, while the one from before is still there', (t) => {
  // Given
  const { run, bridge } = startRun(t);
  run.changeAddress('localhost');
  run.changeMount('/srv/code');
  t.mock.timers.tick(MOUNT_TYPED_MS);
  bridge.tellLocal(0, { step: 'recreate', mount: '/srv/code' });
  run.recreate();
  t.mock.timers.tick(0);
  for (const state of [{ step: 'download', received: 0 }, { step: 'failed', at: 'start', problem: { what: "The container didn't start.", fix: '' } }]) bridge.tellLocal(1, state);

  // When
  run.changeMount('/srv/data');
  t.mock.timers.tick(MOUNT_TYPED_MS);

  // Then
  assert.deepEqual(bridge.started.at(-1), { local: { mount: '/srv/data' } });
});

test('Try again recreates the container with the folder you said it may be recreated with', (t) => {
  // Given
  const { run, bridge } = startRun(t);
  run.changeAddress('localhost');
  run.changeMount('/srv/code');
  t.mock.timers.tick(MOUNT_TYPED_MS);
  bridge.tellLocal(0, { step: 'recreate', mount: '/srv/code' });
  run.recreate();
  t.mock.timers.tick(0);
  bridge.tellLocal(1, { step: 'failed', at: 'start', problem: { what: "The container didn't start.", fix: '' } });

  // When
  run.retry();
  t.mock.timers.tick(TYPED_MS);

  // Then
  assert.deepEqual(bridge.started.at(-1), { local: { mount: '/srv/code', recreate: true } });
});

test('a container that has just been recreated is recreated for another folder without asking again', (t) => {
  // Given
  const { run, bridge } = startRun(t);
  run.changeAddress('localhost');
  run.changeMount('/srv/code');
  t.mock.timers.tick(MOUNT_TYPED_MS);
  bridge.tellLocal(0, { step: 'recreate', mount: '/srv/code' });
  run.recreate();
  t.mock.timers.tick(0);
  for (const state of [{ step: 'download', received: 0 }, { step: 'connected', reach: 'localhost', size: 200, mount: '/srv/code' }]) bridge.tellLocal(1, state);

  // When
  run.changeMount('/srv/data');
  t.mock.timers.tick(MOUNT_TYPED_MS);

  // Then
  assert.deepEqual(bridge.started.at(-1), { local: { mount: '/srv/data', recreate: true } });
});

test('a container that the app has just created is recreated for another folder without asking, as nothing runs there yet', (t) => {
  // Given
  const { run, bridge } = startRun(t);
  run.changeAddress('localhost');
  t.mock.timers.tick(TYPED_MS);
  bridge.tellLocal(0, { step: 'download', received: 0 });

  // When
  run.changeMount('/srv/code');
  t.mock.timers.tick(MOUNT_TYPED_MS);

  // Then
  assert.deepEqual(bridge.started.at(-1), { local: { mount: '/srv/code', recreate: true } });
});

// Tests for how the app's container on the local machine is set up and updated
// (localContainer.main.ts), with a mock of it (ScriptedLocalContainer) and a clock that the
// tests move on: what's asked of Docker for each state the container may be in, with a folder to
// mount and without, what's told along the way, and what comes of something going wrong. npm
// test runs them.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import type { LocalSetupState } from '../bridge.ts';
import { ContainerStates } from './container-state/containerStates.main.ts';
import { SetupRun } from '../setup-run/setupRun.main.ts';
import { SetupTestClock } from '../setup-run/setupTestClock.main.ts';
import { ToldStates } from '../setup-run/toldStates.main.ts';
import { ScriptedLocalContainer } from './scriptedLocalContainer.main.ts';

// What docker says when Docker isn't running, and when a download can't reach the internet.
const NOT_RUNNING = 'error during connect: Get "http://%2F%2F.%2Fpipe%2FdockerDesktopLinuxEngine/v1.51/containers/floqix/json": The system cannot find the file specified.';
const OFFLINE = 'failed to resolve reference "ghcr.io/floqix/floqix:latest": failed to do request: Head "https://ghcr.io/v2/floqix/floqix/manifests/latest": dial tcp: lookup ghcr.io: no such host';

// What Docker says of a layer of 200 bytes that has come whole, and of one that's half
// here.
const WHOLE = [
  { id: 'a', status: 'Downloading', progressDetail: { current: 200, total: 200 } },
  { id: 'a', status: 'Download complete' },
];
const HALF = [{ id: 'b', status: 'Downloading', progressDetail: { current: 50, total: 100 } }];

// A folder to mount in the container, and another.
const MOUNT = '/srv/code';
const OTHER_MOUNT = '/srv/data';

// A run of a setup, with what it tells and what ends it, which the end of the test t does too.
function runOn(t: TestContext) {
  const told = new ToldStates<LocalSetupState>();
  const ending = new AbortController();
  t.after(() => ending.abort());
  return { told, ending, run: new SetupRun(told.add, ending.signal) };
}

test('connects to a container that is running, and asks Docker for nothing more', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  const { run } = runOn(t);

  // When
  await container.setUp(run);

  // Then
  assert.deepEqual(container.asked, ['find', 'connect']);
});

test('says that the container on the local machine is reached as localhost, once it has answered', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  const { told, run } = runOn(t);

  // When
  await container.setUp(run);

  // Then
  assert.deepEqual(told.all, [{ step: 'docker' }, { step: 'start' }, { step: 'connected', reach: 'localhost' }]);
});

test('starts a container that is stopped, rather than create another', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  container.looks = [() => ContainerStates.STOPPED];
  const { run } = runOn(t);

  // When
  await container.setUp(run);

  // Then
  assert.deepEqual(container.asked, ['find', 'start', 'connect']);
});

test('downloads the image and creates the container where there is none', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  container.looks = [() => ContainerStates.MISSING];
  const { run } = runOn(t);

  // When
  await container.setUp(run);

  // Then
  assert.deepEqual(container.asked, ['find', 'download', 'create', 'connect']);
});

test('says how big the image it downloaded is, from when the container starts', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  container.looks = [() => ContainerStates.MISSING];
  container.lines = WHOLE;
  const { told, run } = runOn(t);

  // When
  await container.setUp(run);

  // Then
  assert.deepEqual(told.all, [{ step: 'docker' }, { step: 'download', received: 0 }, { step: 'start', size: 200 }, { step: 'connected', reach: 'localhost', size: 200 }]);
});

test('says why Docker does not answer, and goes on by itself once it does', async (t) => {
  // Given
  const clock = new SetupTestClock(t);
  const container = new ScriptedLocalContainer();
  container.looks = [ScriptedLocalContainer.failing(new Error(NOT_RUNNING)), ScriptedLocalContainer.failing(new Error(NOT_RUNNING)), () => ContainerStates.RUNNING];
  const { told, run } = runOn(t);

  // When
  const running = container.setUp(run);
  await clock.pass(5000);
  await running;

  // Then
  const problem = { what: "Docker isn't running.", fix: 'Start it, such as by opening Docker Desktop, and this goes on by itself.' };
  assert.deepEqual(told.all, [{ step: 'docker' }, { step: 'docker', problem }, { step: 'start' }, { step: 'connected', reach: 'localhost' }]);
});

test('says how much has come only once Docker has had a moment to say how big it all is', async (t) => {
  // Given
  const clock = new SetupTestClock(t);
  const container = new ScriptedLocalContainer();
  container.looks = [() => ContainerStates.MISSING];
  container.lines = [...WHOLE, ...HALF];
  container.downloadEnds = new Promise(() => {});
  const { told, run } = runOn(t);
  void container.setUp(run);

  // When
  await clock.pass(900);
  const early = told.last();
  await clock.pass(400);
  const later = told.last();

  // Then
  assert.deepEqual([early, later], [
    { step: 'download', received: 0 },
    { step: 'download', received: 250, size: 300 },
  ]);
});

test('says it is extracting the image once every layer has come', async (t) => {
  // Given
  const clock = new SetupTestClock(t);
  const container = new ScriptedLocalContainer();
  container.looks = [() => ContainerStates.MISSING];
  container.lines = WHOLE;
  container.downloadEnds = new Promise(() => {});
  const { told, run } = runOn(t);
  void container.setUp(run);

  // When
  await clock.pass(1300);

  // Then
  assert.deepEqual(told.last(), { step: 'extract', size: 200 });
});

test('starts the container from an image that is here already when the download fails', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  container.looks = [() => ContainerStates.MISSING];
  container.downloadError = new Error(OFFLINE);
  const { told, run } = runOn(t);

  // When
  await container.setUp(run);

  // Then
  assert.deepEqual(told.last(), { step: 'connected', reach: 'localhost' });
});

test('says what kept the image from downloading when there is none here to create the container from', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  container.looks = [() => ContainerStates.MISSING];
  container.downloadError = new Error(OFFLINE);
  container.createError = new Error('Unable to find image locally');
  const { told, run } = runOn(t);

  // When
  await container.setUp(run);

  // Then
  const problem = { what: "The container's image didn't download.", fix: 'Check your internet connection, then try again.' };
  assert.deepEqual(told.last(), { step: 'failed', at: 'download', problem });
});

test("says what Docker said when it can't create the container", async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  container.looks = [() => ContainerStates.MISSING];
  container.lines = WHOLE;
  container.createError = new Error("docker: Error response from daemon: mkdir /var/lib/docker/volumes/floqix-home: read-only file system\n\nRun 'docker run --help' for more information");
  const { told, run } = runOn(t);

  // When
  await container.setUp(run);

  // Then
  const problem = { what: "The container didn't start.", fix: 'docker: Error response from daemon: mkdir /var/lib/docker/volumes/floqix-home: read-only file system' };
  assert.deepEqual(told.last(), { step: 'failed', at: 'start', problem, size: 200 });
});

test('tries again while the container that started is still coming up', async (t) => {
  // Given
  const clock = new SetupTestClock(t);
  const container = new ScriptedLocalContainer();
  const coming = new Error("host-server: can't reach the server at /tmp/host-server.sock: connect ENOENT /tmp/host-server.sock");
  container.connects = [ScriptedLocalContainer.failing(coming), ScriptedLocalContainer.failing(coming), () => {}];
  const { told, run } = runOn(t);

  // When
  const running = container.setUp(run);
  await clock.pass(2000);
  await running;

  // Then
  assert.deepEqual(told.steps(), ['docker', 'start', 'connected']);
});

test('times out on a container that is running but answers nothing for 30 seconds', async (t) => {
  // Given
  const clock = new SetupTestClock(t);
  const container = new ScriptedLocalContainer();
  container.connects = [ScriptedLocalContainer.failing(new Error("The host server didn't answer."))];
  const { told, run } = runOn(t);

  // When
  const running = container.setUp(run);
  await clock.pass(31_000);
  await running;

  // Then
  const problem = { what: "The container is running, but didn't answer.", fix: "The host server didn't answer." };
  assert.deepEqual(told.last(), { step: 'failed', at: 'start', problem });
});

test('says at once what to do about a container from an older version, which waiting would not change', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  container.connects = [ScriptedLocalContainer.failing(new Error('OCI runtime exec failed: exec failed: unable to start container process: exec: "host-server": executable file not found in $PATH: unknown'))];
  const { told, run } = runOn(t);

  // When
  await container.setUp(run);

  // Then
  assert.equal(told.last()?.step, 'failed');
});

test('ends the download, and tells nothing more, once it is stopped', async (t) => {
  // Given
  const clock = new SetupTestClock(t);
  const container = new ScriptedLocalContainer();
  container.looks = [() => ContainerStates.MISSING];
  container.lines = WHOLE;
  container.downloadEnds = new Promise(() => {});
  const { told, ending, run } = runOn(t);
  void container.setUp(run);
  await clock.pass(100);

  // When
  ending.abort();
  await clock.pass(5000);

  // Then
  assert.deepEqual({ asked: container.asked, told: told.all }, { asked: ['find', 'download', 'download stopped'], told: [{ step: 'docker' }, { step: 'download', received: 0 }] });
});

test('creates no container once it is stopped while it downloads the image', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  container.looks = [() => ContainerStates.MISSING];
  const pull = Promise.withResolvers<void>();
  container.downloadEnds = pull.promise;
  container.downloadError = new Error('The operation was aborted');
  const { told, ending, run } = runOn(t);
  const running = container.setUp(run);
  await told.until('download');

  // When
  ending.abort();
  pull.resolve();
  await running;

  // Then
  assert.deepEqual(container.asked, ['find', 'download', 'download stopped']);
});

test('stops looking for Docker once it is stopped', async (t) => {
  // Given
  const clock = new SetupTestClock(t);
  const container = new ScriptedLocalContainer();
  container.looks = [ScriptedLocalContainer.failing(new Error(NOT_RUNNING))];
  const { ending, run } = runOn(t);
  const running = container.setUp(run);
  await clock.pass(100);

  // When
  ending.abort();
  await clock.pass(10_000);
  await running;

  // Then
  assert.deepEqual(container.asked, ['find']);
});

test('to update the container, downloads the image, then recreates the container from it', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  const { run } = runOn(t);

  // When
  await container.update(run);

  // Then
  assert.deepEqual(container.asked, ['find', 'download', 'create', 'connect']);
});

test('to update the container, leaves it as it was when the image doesn’t come', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  container.downloadError = new Error(OFFLINE);
  const { run } = runOn(t);

  // When
  await container.update(run);

  // Then
  assert.deepEqual(container.asked, ['find', 'download']);
});

test('looks for the folder to mount before it downloads anything, and creates the container with it', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  container.looks = [() => ContainerStates.MISSING];
  const { run } = runOn(t);

  // When
  await container.setUp(run, { mount: MOUNT });

  // Then
  assert.deepEqual(container.asked, ['find', 'look for /srv/code', 'download', 'create with /srv/code', 'connect']);
});

test('says which folder it mounts, from before it has found Docker', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  container.looks = [() => ContainerStates.MISSING];
  container.lines = WHOLE;
  const { told, run } = runOn(t);

  // When
  await container.setUp(run, { mount: MOUNT });

  // Then
  const expected = [
    { step: 'docker', mount: MOUNT },
    { step: 'folder', mount: MOUNT },
    { step: 'download', received: 0, mount: MOUNT },
    { step: 'start', size: 200, mount: MOUNT },
    { step: 'connected', reach: 'localhost', size: 200, mount: MOUNT },
  ];
  assert.deepEqual(told.all, expected);
});

test("goes no further when there's no folder at the path given", async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  container.looks = [() => ContainerStates.MISSING];
  container.folderIsThere = false;
  const { told, run } = runOn(t);

  // When
  await container.setUp(run, { mount: MOUNT });

  // Then
  const problem = { what: "There's no folder at /srv/code.", fix: 'Create it, then try again, or enter another folder under Advanced.' };
  const expected = { asked: ['find', 'look for /srv/code'], told: { step: 'failed', at: 'folder', problem, mount: MOUNT } };
  assert.deepEqual({ asked: container.asked, told: told.last() }, expected);
});

test("says so when Docker can't mount the folder", async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  container.looks = [() => ContainerStates.MISSING];
  container.createError = new Error('Error response from daemon: mounts denied: \nThe path /srv/code is not shared from the host and is not known to Docker.');
  const { told, run } = runOn(t);

  // When
  await container.setUp(run, { mount: MOUNT });

  // Then
  const problem = { what: "Docker Desktop doesn't share /srv/code with containers.", fix: "Add it in Docker Desktop's settings, under Resources > File sharing, then try again." };
  assert.deepEqual(told.last(), { step: 'failed', at: 'start', problem, mount: MOUNT });
});

test('connects to a running container that has the folder mounted already', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  container.mount = MOUNT;
  const { run } = runOn(t);

  // When
  await container.setUp(run, { mount: MOUNT });

  // Then
  assert.deepEqual(container.asked, ['find', 'connect']);
});

test('looks for the folder before it starts a stopped container that has it mounted', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  container.looks = [() => ContainerStates.STOPPED];
  container.mount = MOUNT;
  const { run } = runOn(t);

  // When
  await container.setUp(run, { mount: MOUNT });

  // Then
  assert.deepEqual(container.asked, ['find', 'look for /srv/code', 'start', 'connect']);
});

test('leaves a running container without the folder as it is, and says that it has to be recreated', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  const { told, run } = runOn(t);

  // When
  await container.setUp(run, { mount: MOUNT });

  // Then
  const expected = { asked: ['find', 'look for /srv/code'], told: { step: 'recreate', mount: MOUNT } };
  assert.deepEqual({ asked: container.asked, told: told.last() }, expected);
});

test('leaves a stopped container with another folder as it is too', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  container.looks = [() => ContainerStates.STOPPED];
  container.mount = OTHER_MOUNT;
  const { told, run } = runOn(t);

  // When
  await container.setUp(run, { mount: MOUNT });

  // Then
  const expected = { asked: ['find', 'look for /srv/code'], told: { step: 'recreate', mount: MOUNT } };
  assert.deepEqual({ asked: container.asked, told: told.last() }, expected);
});

test('recreates a container with another folder once it may', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  container.mount = OTHER_MOUNT;
  const { run } = runOn(t);

  // When
  await container.setUp(run, { mount: MOUNT, recreate: true });

  // Then
  assert.deepEqual(container.asked, ['find', 'look for /srv/code', 'download', 'create with /srv/code', 'connect']);
});

test('recreates nothing when the container has the folder already, even when it may', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  container.mount = MOUNT;
  const { run } = runOn(t);

  // When
  await container.setUp(run, { mount: MOUNT, recreate: true });

  // Then
  assert.deepEqual(container.asked, ['find', 'connect']);
});

test('says that a container that still has a folder has to be recreated to have none', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  container.mount = MOUNT;
  const { told, run } = runOn(t);

  // When
  await container.setUp(run, { mount: '' });

  // Then
  assert.deepEqual({ asked: container.asked, told: told.last() }, { asked: ['find'], told: { step: 'recreate' } });
});

test('recreates a container without the folder it had once it may', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  container.mount = MOUNT;
  const { run } = runOn(t);

  // When
  await container.setUp(run, { mount: '', recreate: true });

  // Then
  assert.deepEqual(container.asked, ['find', 'download', 'create', 'connect']);
});

test('leaves a container its folder when it is asked for none in particular, and says which it is', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  container.mount = MOUNT;
  const { told, run } = runOn(t);

  // When
  await container.setUp(run);

  // Then
  const expected = [{ step: 'docker' }, { step: 'start', mount: MOUNT }, { step: 'connected', reach: 'localhost', mount: MOUNT }];
  assert.deepEqual(told.all, expected);
});

test('to update the container, looks for the folder it has, and recreates it with that', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  container.mount = MOUNT;
  const { run } = runOn(t);

  // When
  await container.update(run);

  // Then
  assert.deepEqual(container.asked, ['find', 'look for /srv/code', 'download', 'create with /srv/code', 'connect']);
});

test('to update the container, leaves it as it was when the folder it has is gone', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  container.mount = MOUNT;
  container.folderIsThere = false;
  const { told, run } = runOn(t);

  // When
  await container.update(run);

  // Then
  const problem = { what: "There's no folder at /srv/code.", fix: 'Create it, then try again. To mount another folder, or none, add the container again.' };
  const expected = { asked: ['find', 'look for /srv/code'], told: { step: 'failed', at: 'folder', problem, mount: MOUNT } };
  assert.deepEqual({ asked: container.asked, told: told.last() }, expected);
});

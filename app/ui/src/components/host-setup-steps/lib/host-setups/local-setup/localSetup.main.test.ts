// Tests for how Add a container gets the container running on the local machine
// (localSetup.main.ts), with a mock of the container (ScriptedLocalContainer) and a clock that
// the tests move on: what it asks of Docker for each way it may find the container, what it
// tells as it goes, and what it does when something goes wrong. npm test runs them.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import type { LocalSetupState } from '../../../../../lib/bridge.ts';
import { ContainerStates } from '../../../../../lib/local-container/container-state/containerStates.main.ts';
import { SetupTestClock } from '../setupTestClock.main.ts';
import { ToldStates } from '../toldStates.main.ts';
import { LocalSetup } from './localSetup.main.ts';
import { ScriptedLocalContainer } from '../../../../../lib/local-container/scriptedLocalContainer.main.ts';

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

// A setup of container, and what it tells, stopped once the test t ends, which recreates the
// container to update it, when recreate says.
function setupWith(t: TestContext, container: ScriptedLocalContainer, recreate = false) {
  const told = new ToldStates<LocalSetupState>();
  const setup = new LocalSetup(container, told.add, recreate);
  t.after(() => setup.stop());
  return { setup, told };
}

test('connects to a container that is running, and asks Docker for nothing more', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  const { setup } = setupWith(t, container);

  // When
  await setup.run();

  // Then
  assert.deepEqual(container.asked, ['find', 'connect']);
});

test('says that the container on the local machine is reached as localhost, once it has answered', async (t) => {
  // Given
  const { setup, told } = setupWith(t, new ScriptedLocalContainer());

  // When
  await setup.run();

  // Then
  assert.deepEqual(told.all, [{ step: 'docker' }, { step: 'start' }, { step: 'connected', reach: 'localhost' }]);
});

test('starts a container that is stopped, rather than create another', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  container.looks = [() => ContainerStates.STOPPED];
  const { setup } = setupWith(t, container);

  // When
  await setup.run();

  // Then
  assert.deepEqual(container.asked, ['find', 'start', 'connect']);
});

test('downloads the image and creates the container where there is none', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  container.looks = [() => ContainerStates.MISSING];
  const { setup } = setupWith(t, container);

  // When
  await setup.run();

  // Then
  assert.deepEqual(container.asked, ['find', 'download', 'create', 'connect']);
});

test('says how big the image it downloaded is, from when the container starts', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  container.looks = [() => ContainerStates.MISSING];
  container.lines = WHOLE;
  const { setup, told } = setupWith(t, container);

  // When
  await setup.run();

  // Then
  assert.deepEqual(told.all, [{ step: 'docker' }, { step: 'download', received: 0 }, { step: 'start', size: 200 }, { step: 'connected', reach: 'localhost', size: 200 }]);
});

test('says why Docker does not answer, and goes on by itself once it does', async (t) => {
  // Given
  const clock = new SetupTestClock(t);
  const container = new ScriptedLocalContainer();
  container.looks = [ScriptedLocalContainer.failing(new Error(NOT_RUNNING)), ScriptedLocalContainer.failing(new Error(NOT_RUNNING)), () => ContainerStates.RUNNING];
  const { setup, told } = setupWith(t, container);

  // When
  const running = setup.run();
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
  const { setup, told } = setupWith(t, container);
  void setup.run();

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
  const { setup, told } = setupWith(t, container);
  void setup.run();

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
  const { setup, told } = setupWith(t, container);

  // When
  await setup.run();

  // Then
  assert.deepEqual(told.last(), { step: 'connected', reach: 'localhost' });
});

test('says what kept the image from downloading when there is none here to create the container from', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  container.looks = [() => ContainerStates.MISSING];
  container.downloadError = new Error(OFFLINE);
  container.createError = new Error('Unable to find image locally');
  const { setup, told } = setupWith(t, container);

  // When
  await setup.run();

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
  const { setup, told } = setupWith(t, container);

  // When
  await setup.run();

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
  const { setup, told } = setupWith(t, container);

  // When
  const running = setup.run();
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
  const { setup, told } = setupWith(t, container);

  // When
  const running = setup.run();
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
  const { setup, told } = setupWith(t, container);

  // When
  await setup.run();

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
  const { setup, told } = setupWith(t, container);
  void setup.run();
  await clock.pass(100);

  // When
  setup.stop();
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
  const { setup, told } = setupWith(t, container);
  const running = setup.run();
  await told.until('download');

  // When
  setup.stop();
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
  const { setup } = setupWith(t, container);
  const running = setup.run();
  await clock.pass(100);

  // When
  setup.stop();
  await clock.pass(10_000);
  await running;

  // Then
  assert.deepEqual(container.asked, ['find']);
});

test('to update the container, downloads the image, then recreates the container from it', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  const { setup } = setupWith(t, container, true);

  // When
  await setup.run();

  // Then
  assert.deepEqual(container.asked, ['find', 'download', 'remove', 'create', 'connect']);
});

test('to update the container, leaves it as it was when the image doesn’t come', async (t) => {
  // Given
  const container = new ScriptedLocalContainer();
  container.downloadError = new Error(OFFLINE);
  const { setup } = setupWith(t, container, true);

  // When
  await setup.run();

  // Then
  assert.deepEqual(container.asked, ['find', 'download']);
});

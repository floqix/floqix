// HostConnection, against a real host server in the test's process, joined through
// host-server connect, as docker exec and ssh join one on a host (see TestHostServer).
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { setImmediate } from 'node:timers/promises';
import type { ProcessEvent } from '../../../../../../host/src/interfaces/ProcessEvent.ts';
import { Testing } from '../../../../../../host/src/testing.ts';
import type { Host } from '../../../bridge.ts';
import { HostConnection } from './hostConnection.main.ts';
import { HostProcessNames } from '../hostProcessNames.main.ts';
import { HostServerConnection } from '../../../hostServerConnection.main.ts';
import type { HostProcess } from '../HostProcess.main.ts';
import { TestHostServer } from '../../../testHostServer.main.ts';

const HOST: Host = { id: 1, name: 'build-box', address: 'build-box', reach: 'localhost' };
// The same host, at another address.
const MOVED: Host = { id: 1, name: 'gpu-01', address: 'gpu-01', reach: 'localhost' };

// The names of this copy of the app's processes, and of another's, as on another machine.
const OWN = new HostProcessNames('0123abcd');
const OTHERS = new HostProcessNames('fedcba98');

// A process the app runs on the host, which starts the mock claude there the first time the
// app connects, in folder, and runs on as the app quits when it outlives it (outlives).
class StartingProcess implements HostProcess {
  readonly name = OWN.newName('tab1');
  private readonly folder: string;
  private readonly outlives: boolean;

  constructor(folder: string, outlives = false) {
    this.folder = folder;
    this.outlives = outlives;
  }

  connected(server: HostServerConnection) {
    void server.request('start', { process: this.name, args: [], cwd: this.folder }).catch(() => {});
  }

  take(_event: ProcessEvent) {}

  outlivesApp() {
    return this.outlives;
  }
}

// A host server, and the app's connection to it, which records each status it tells, both
// ended once the test is done.
async function hostConnection(t: TestContext) {
  const server = await TestHostServer.start();
  t.after(() => server.stop());
  const connection = new HostConnection(HOST, async () => HostServerConnection.open(await server.connectCommand(), 'container'), OWN);
  t.after(() => connection.close());
  const told: string[] = [];
  connection.onStatus((status) => told.push(status));
  return { server, connection, told };
}

test('connects to the host, and says so, without showing the attempt, which the app made by itself', async (t) => {
  // Given
  const { connection, told } = await hostConnection(t);

  // When
  connection.connect();
  await Testing.waitFor(() => told.length > 0);

  // Then
  assert.deepEqual(told, ['connected']);
});

test('an attempt you ask for shows as connecting until it ends', async (t) => {
  // Given
  const { connection, told } = await hostConnection(t);

  // When
  connection.connect(true);
  await Testing.waitFor(() => told.includes('connected'));

  // Then
  assert.deepEqual(told, ['connecting', 'connected']);
});

test("an attempt you ask for that fails shows as connecting, then offline, as the host doesn't answer", async (t) => {
  // Given
  const connection = new HostConnection(HOST, () => Promise.reject(new Error('Nothing answered at build-box.')), OWN);
  t.after(() => connection.close());
  const told: string[] = [];
  connection.onStatus((status) => told.push(status));

  // When
  connection.connect(true);
  await Testing.waitFor(() => told.length === 2);

  // Then
  assert.deepEqual(told, ['connecting', 'offline']);
});

test('an attempt made now ends once the app has connected', async (t) => {
  // Given
  const { connection } = await hostConnection(t);

  // When
  await connection.tryNow();

  // Then
  assert.equal(connection.status(), 'connected');
});

test("an attempt made now ends once it has failed, as the host doesn't answer", async (t) => {
  // Given
  const connection = new HostConnection(HOST, () => Promise.reject(new Error('Nothing answered at build-box.')), OWN);
  t.after(() => connection.close());

  // When
  await connection.tryNow();

  // Then
  assert.equal(connection.whyOffline(), 'Nothing answered at build-box.');
});

test('trying now waits for the attempt under way, rather than make another', async (t) => {
  // Given
  const attempts = [Promise.withResolvers<HostServerConnection>(), Promise.withResolvers<HostServerConnection>()];
  const [first] = attempts;
  const connection = new HostConnection(HOST, () => (attempts.shift() ?? first).promise, OWN);
  t.after(() => connection.close());
  connection.connect();

  // When
  const trying = connection.tryNow();
  first.reject(new Error('Nothing answered at build-box.'));
  await trying;

  // Then
  assert.equal(attempts.length, 1);
});

test('connects again by itself once the connection drops, as when the network goes', async (t) => {
  // Given
  const { server, connection, told } = await hostConnection(t);
  connection.connect();
  await Testing.waitFor(() => told.includes('connected'));

  // When
  await server.dropConnections();
  await Testing.waitFor(() => told.length === 3);

  // Then
  assert.deepEqual(told, ['connected', 'offline', 'connected']);
});

test('reconnect ends the connection, and the app connects again by itself', async (t) => {
  // Given
  const { connection, told } = await hostConnection(t);
  connection.connect();
  await Testing.waitFor(() => told.includes('connected'));

  // When
  connection.reconnect();
  await Testing.waitFor(() => told.length === 3);

  // Then
  assert.deepEqual(told, ['connected', 'offline', 'connected']);
});

test('says since when it is offline, from when its connection drops until it has another', async (t) => {
  // Given
  const { server, connection, told } = await hostConnection(t);
  const saysSince: boolean[] = [];
  connection.onStatus(() => saysSince.push(connection.offlineSince() !== undefined));
  connection.connect();
  await Testing.waitFor(() => told.includes('connected'));

  // When
  await server.dropConnections();
  await Testing.waitFor(() => told.length === 3);

  // Then
  // Told connected, offline and connected.
  assert.deepEqual(saysSince, [false, true, false]);
});

test("a host the app hasn't reached yet doesn't say since when it's offline", async (t) => {
  // Given
  const connection = new HostConnection(HOST, () => Promise.reject(new Error('Nothing answered at build-box.')), OWN);
  t.after(() => connection.close());
  const told: string[] = [];
  connection.onStatus((status) => told.push(status));

  // When
  connection.connect(true);
  await Testing.waitFor(() => told.length === 2);

  // Then
  assert.equal(connection.offlineSince(), undefined);
});

test("says why it couldn't reach the host, once an attempt has failed", async (t) => {
  // Given
  const connection = new HostConnection(HOST, () => Promise.reject(new Error('Nothing answered at build-box.')), OWN);
  t.after(() => connection.close());
  const why = [connection.whyOffline()];
  connection.onUnreached(() => why.push(connection.whyOffline()));

  // When
  connection.connect();
  await Testing.waitFor(() => why.length === 2);

  // Then
  assert.deepEqual(why, [undefined, 'Nothing answered at build-box.']);
});

test("doesn't say why it was offline once it has connected", async (t) => {
  // Given
  const server = await TestHostServer.start();
  t.after(() => server.stop());
  // The first attempt fails, and the next one connects.
  const failures = [new Error('Nothing answered at build-box.')];
  const open = async () => {
    const failure = failures.shift();
    if (failure) throw failure;
    return HostServerConnection.open(await server.connectCommand(), 'container');
  };
  const connection = new HostConnection(HOST, open, OWN);
  t.after(() => connection.close());

  // When
  connection.connect();
  await connection.untilConnected();

  // Then
  assert.equal(connection.whyOffline(), undefined);
});

test("as it connects, ends this copy of the app's processes there that nothing runs any more, and leaves other apps' alone", async (t) => {
  // Given
  const { server, connection } = await hostConnection(t);
  const left = OWN.newName('tab1');
  const others = OTHERS.newName('tab1');
  server.processes.start(left, [], server.folder, { send() {} });
  server.processes.start(others, [], server.folder, { send() {} });

  // When
  connection.connect();
  await Testing.waitFor(() => server.processes.list().some((each) => each.process === left && !each.running));

  // Then
  const running = server.processes.list().map((each) => [each.process === left ? 'left' : 'others', each.running]);
  assert.deepEqual(running, [
    ['left', false],
    ['others', true],
  ]);
});

test('hands on what the host server answers a request', async (t) => {
  // Given
  const { connection, told } = await hostConnection(t);
  connection.connect();
  await Testing.waitFor(() => told.includes('connected'));

  // When
  const answer = await connection.request('list', {});

  // Then
  assert.deepEqual(answer, { processes: [] });
});

test('rejects a request while the host is offline, saying so', async (t) => {
  // Given
  const { connection } = await hostConnection(t);

  // When
  const answer = connection.request('list', {});

  // Then
  await assert.rejects(answer, /^Error: build-box is offline\.$/);
});

test('says once it has connected, to what waits for that', async (t) => {
  // Given
  const { connection } = await hostConnection(t);
  const waiting = connection.untilConnected().then(() => connection.status());

  // When
  connection.connect();
  const status = await waiting;

  // Then
  assert.equal(status, 'connected');
});

test('a wait for a while for the connection ends once it has connected', async (t) => {
  // Given
  const { connection } = await hostConnection(t);
  const waiting = connection.untilConnectedWithin(60_000).then(() => connection.status());

  // When
  connection.connect();
  const status = await waiting;

  // Then
  assert.equal(status, 'connected');
});

test('a wait for a while for the connection ends without one once the while is over', async (t) => {
  // Given
  const { connection } = await hostConnection(t);

  // When
  await connection.untilConnectedWithin(10);

  // Then
  assert.equal(connection.status(), 'offline');
});

test("moving to the host's new address keeps the app's processes there running", async (t) => {
  // Given
  const { server, connection, told } = await hostConnection(t);
  connection.run(new StartingProcess(server.folder));
  connection.connect();
  await Testing.waitFor(() => server.processes.list().some((each) => each.running));

  // When
  connection.moveTo(MOVED, async () => HostServerConnection.open(await server.connectCommand(), 'container'));
  await Testing.waitFor(() => told.length === 3);

  // Then
  const after = { host: connection.host, told, running: server.processes.list().map((each) => each.running) };
  assert.deepEqual(after, { host: MOVED, told: ['connected', 'connecting', 'connected'], running: [true] });
});

test("a host that moves says since when it's offline, until the app reaches it there", async (t) => {
  // Given
  const { connection, told } = await hostConnection(t);
  connection.connect();
  await Testing.waitFor(() => told.includes('connected'));

  // When
  connection.moveTo(MOVED, () => Promise.reject(new Error('Nothing answered at build-box-2.')));
  await Testing.waitFor(() => told.includes('offline'));

  // Then
  assert.notEqual(connection.offlineSince(), undefined);
});

test('an attempt under way as the host moves comes to nothing', async (t) => {
  // Given
  const server = await TestHostServer.start();
  t.after(() => server.stop());
  const open = async () => HostServerConnection.open(await server.connectCommand(), 'container');
  const before = Promise.withResolvers<HostServerConnection>();
  const connection = new HostConnection(HOST, () => before.promise, OWN);
  t.after(() => connection.close());
  connection.connect();
  connection.moveTo(MOVED, open);
  await connection.untilConnected();
  const late = await open();

  // When
  before.resolve(late);
  await Testing.waitFor(() => late.isClosed());

  // Then
  assert.equal(connection.status(), 'connected');
});

test('an attempt under way as the host moves that fails leaves the new one going', async (t) => {
  // Given
  const before = Promise.withResolvers<HostServerConnection>();
  const connection = new HostConnection(HOST, () => before.promise, OWN);
  t.after(() => connection.close());
  connection.connect();
  connection.moveTo(MOVED, () => new Promise(() => {}));

  // When
  before.reject(new Error('Nothing answered at build-box.'));
  await setImmediate();

  // Then
  assert.equal(connection.status(), 'connecting');
});

test("closing ends the app's processes on the host", async (t) => {
  // Given
  const { server, connection } = await hostConnection(t);
  const process = new StartingProcess(server.folder);
  connection.run(process);
  connection.connect();
  await Testing.waitFor(() => server.processes.list().some((each) => each.running));

  // When
  await connection.close();
  await Testing.waitFor(() => !server.processes.list().some((each) => each.running));

  // Then
  const running = server.processes.list().filter((each) => each.running);
  assert.deepEqual(running, []);
});

test("quitting ends the app's processes on the host, but for those that outlive it", async (t) => {
  // Given
  const { server, connection } = await hostConnection(t);
  const idle = new StartingProcess(server.folder);
  const atWork = new StartingProcess(server.folder, true);
  connection.run(idle);
  connection.run(atWork);
  connection.connect();
  await Testing.waitFor(() => server.processes.list().filter((each) => each.running).length === 2);

  // When
  await connection.quit();
  await Testing.waitFor(() => server.processes.list().some((each) => !each.running));

  // Then
  const running = server.processes.list().filter((each) => each.running).map((each) => each.process);
  assert.deepEqual(running, [atWork.name]);
});

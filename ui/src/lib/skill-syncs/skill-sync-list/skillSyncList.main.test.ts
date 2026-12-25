// SkillSyncList, against a real host server in the test's process (see TestHostServer), and
// against a mock of one from before it had synced skills (see MockHostServer). The tests of
// what the host server does with the skills are beside SyncedSkills, in
// host/src/synced-skills/.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import type { Host } from '../../bridge.ts';
import { HostConnection } from '../../host-connection/hostConnection.main.ts';
import { HostProcessNames } from '../../hostProcessNames.main.ts';
import { HostServerConnection } from '../../hostServerConnection.main.ts';
import { MockAccount } from '../../mockAccount.main.ts';
import { MockHostServer } from '../../mock-host-server/mockHostServer.main.ts';
import { TestHostServer } from '../../testHostServer.main.ts';
import type { SyncRecord } from '../interfaces/SyncRecord.main.ts';
import { SkillSyncList } from './skillSyncList.main.ts';

const HOST: Host = { id: 1, name: 'build-box', address: 'build-box', reach: 'localhost' };

// A list of syncs, with none at first, to a container of the test t's own, which has a
// project in folder, and a skill on the local machine (skill). It's offline until the
// connection connects. saves has what the list saved, and synced the folders whose skills
// changed.
async function container(t: TestContext) {
  const server = await TestHostServer.start();
  t.after(() => server.stop());
  const connection = new HostConnection(HOST, async () => HostServerConnection.open(await server.connectCommand(), 'container'), new HostProcessNames('0123abcd'));
  t.after(() => connection.close());
  const folder = path.join(server.folder, 'pantry');
  fs.mkdirSync(folder);
  const skill = path.join(server.folder, 'skills', 'write-tests');
  fs.mkdirSync(skill, { recursive: true });
  fs.writeFileSync(path.join(skill, 'SKILL.md'), 'first');
  const saves: SyncRecord[][] = [];
  const synced: string[] = [];
  const list = new SkillSyncList({ saved: [], connectionOf: () => connection, onChange: (records) => saves.push(records), onSynced: (_hostId, at) => synced.push(at) });
  const copy = path.join(folder, 'floqix_skill_sync', '.claude', 'skills', 'write-tests', 'SKILL.md');
  return { connection, folder, skill, list, saves, synced, copy };
}

// The same, connected, with the skill synced.
async function withSkill(t: TestContext) {
  const made = await container(t);
  made.connection.connect();
  await made.connection.untilConnected();
  made.list.turn(made.skill, HOST.id, made.folder, true);
  await made.list.check(HOST.id, made.folder);
  return made;
}

test('a skill turned on is copied to the host', async (t) => {
  // Given
  const { connection, list, skill, folder, copy } = await container(t);
  connection.connect();
  await connection.untilConnected();

  // When
  list.turn(skill, HOST.id, folder, true);
  await list.check(HOST.id, folder);

  // Then
  assert.equal(fs.readFileSync(copy, 'utf8'), 'first');
});

test('a skill turned on is synced once it is copied', async (t) => {
  // Given
  const { list } = await withSkill(t);

  // When
  const [sync] = list.list();

  // Then
  assert.equal(sync.state, 'synced');
});

test('a skill turned on while its host is offline waits', async (t) => {
  // Given
  const { list, skill, folder } = await container(t);

  // When
  list.turn(skill, HOST.id, folder, true);

  // Then
  assert.deepEqual(list.list().map(({ state }) => state), ['waiting']);
});

test('a skill that waits is copied once the app connects to its host', async (t) => {
  // Given
  const { connection, list, skill, folder, copy } = await container(t);
  list.turn(skill, HOST.id, folder, true);

  // When
  connection.connect();
  await connection.untilConnected();
  list.hostChanged(HOST.id, 'connected');
  await list.check(HOST.id, folder);

  // Then
  assert.equal(fs.existsSync(copy), true);
});

test('an edit on the local machine reaches the host at the next check', async (t) => {
  // Given
  const { list, skill, folder, copy } = await withSkill(t);
  fs.writeFileSync(path.join(skill, 'SKILL.md'), 'second');

  // When
  await list.check(HOST.id, folder);

  // Then
  assert.equal(fs.readFileSync(copy, 'utf8'), 'second');
});

test('a skill that is the same on the host is not copied again', async (t) => {
  // Given
  const { list, folder, synced } = await withSkill(t);

  // When
  await list.check(HOST.id, folder);

  // Then
  assert.deepEqual(synced, [folder]);
});

test('a check that fails as the syncs are saved does not stop the next one', async (t) => {
  // Given
  const { connection, skill, folder, copy } = await container(t);
  connection.connect();
  await connection.untilConnected();
  const errors = t.mock.method(console, 'error', () => {});
  let full = true;
  const save = () => {
    if (full) throw new Error('The disk is full.');
  };
  const list = new SkillSyncList({ saved: [{ skill, hostId: HOST.id, folder, pending: true }], connectionOf: () => connection, onChange: save, onSynced: () => {} });
  await list.check(HOST.id, folder);
  errors.mock.restore();
  full = false;

  // When
  await list.check(HOST.id, folder);

  // Then
  assert.equal(fs.existsSync(copy), true);
});

test('a skill turned off is deleted on the host', async (t) => {
  // Given
  const { list, skill, folder } = await withSkill(t);

  // When
  list.turn(skill, HOST.id, folder, false);
  await list.check(HOST.id, folder);

  // Then
  assert.equal(fs.existsSync(path.join(folder, 'floqix_skill_sync')), false);
});

test('a skill taken off the Skills page is deleted on the host', async (t) => {
  // Given
  const { list, folder, copy } = await withSkill(t);

  // When
  list.keepSkills([]);
  await list.check(HOST.id, folder);

  // Then
  assert.equal(fs.existsSync(copy), false);
});

test('a skill turned off while its host is offline is kept, to be deleted later', async (t) => {
  // Given
  const { connection, list, skill, folder, saves } = await withSkill(t);
  await connection.close();

  // When
  list.turn(skill, HOST.id, folder, false);

  // Then
  assert.equal(saves.at(-1)?.[0].off, true);
});

test('a project whose folder is gone says why its skills could not be synced', async (t) => {
  // Given
  const { list, folder } = await withSkill(t);
  fs.rmSync(folder, { recursive: true });

  // When
  await list.check(HOST.id, folder);

  // Then
  assert.deepEqual(list.list().map(({ state, problem }) => ({ state, problem })), [{ state: 'failed', problem: `There's no folder at ${folder}.` }]);
});

test("a second skill whose folder has the same name isn't copied over the first", async (t) => {
  // Given
  const { list, folder, skill } = await withSkill(t);
  const other = path.join(skill, '..', '..', 'more', 'write-tests');
  fs.mkdirSync(other, { recursive: true });
  fs.writeFileSync(path.join(other, 'SKILL.md'), 'other');

  // When
  list.turn(other, HOST.id, folder, true);
  await list.check(HOST.id, folder);

  // Then
  assert.deepEqual(list.list().map(({ state }) => state), ['synced', 'failed']);
});

test('syncs to a project that has gone from the app are forgotten', async (t) => {
  // Given
  const { list } = await withSkill(t);

  // When
  list.keepTargets([]);

  // Then
  assert.deepEqual(list.list(), []);
});

test('a container too old to sync skills says how to update it', async (t) => {
  // Given
  const { skill } = await container(t);
  const connection = new HostConnection(HOST, () => HostServerConnection.open(new MockHostServer({ account: new MockAccount(), old: true }), 'container'), new HostProcessNames('0123abcd'));
  t.after(() => connection.close());
  connection.connect();
  await connection.untilConnected();
  const list = new SkillSyncList({ saved: [], connectionOf: () => connection, onChange: () => {}, onSynced: () => {} });

  // When
  list.turn(skill, HOST.id, '/workspace', true);
  await list.check(HOST.id, '/workspace');

  // Then
  assert.equal(list.list()[0].problem, 'The container build-box is too old to sync skills. To update it, recreate the container from the latest image.');
});

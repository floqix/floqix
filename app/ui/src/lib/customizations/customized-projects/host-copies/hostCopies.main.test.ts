// Tests for the copies of your skills and plugins that a host keeps, as far as the app knows of them
// (hostCopies.main.ts), against a real host server in the test's process (see TestHostServer). What it
// does with a copy is tested beside CopiesFolder, in app/host/src/host-server/copies-folder/.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { CopyHash } from '../../../../../../host/src/copy-hash/copyHash.ts';
import { FolderFiles } from '../../../../../../host/src/folder-files/folderFiles.ts';
import { TempFolder } from '../../../../../../host/src/test-helpers/tempFolder.ts';
import { TestHostClient } from '../../../host-clients/host-client/testHostClient.main.ts';
import { MockHostServer } from '../../../mock-host-server/mockHostServer.main.ts';
import { MockClaudeAccount } from '../../../mockClaudeAccount.main.ts';
import { TestHostServer } from '../../../test-host-server/testHostServer.main.ts';
import type { CopiableFolder } from '../added-customizations/interfaces/CopiableFolder.main.ts';
import { HostCopies } from './hostCopies.main.ts';

// The folder of a skill of yours called name, as it was read.
async function skill(name: string): Promise<CopiableFolder> {
  const folder = path.join(TempFolder.make(), name);
  fs.mkdirSync(folder);
  fs.writeFileSync(path.join(folder, 'SKILL.md'), `# ${name}`);
  return { id: `skills/${name}`, name, path: folder, hash: CopyHash.ofFiles(await FolderFiles.read(folder)) };
}

// The app's client of a container, whose host server runs in the test's process, once it's connected.
async function connected(t: TestContext) {
  const server = await TestHostServer.start();
  t.after(() => server.stop());
  const client = new TestHostClient(() => server.connectCommand());
  t.after(() => client.close());
  await client.connected();
  return client;
}

// What's known in copies of the copy of each of folders.
function known(copies: HostCopies, folders: CopiableFolder[]) {
  return folders.map((folder) => (copies.has(folder) ? 'there' : copies.isHeldUp(folder) ? 'held up' : 'unknown'));
}

// What the app logs as errors in the test, which are then not printed.
function errorsOf(t: TestContext) {
  const { mock } = t.mock.method(console, 'error', () => {});
  return () => mock.calls.map((call) => String(call.arguments[0]));
}

test('a host gets a copy of each skill that it lacks', async (t) => {
  // Given
  const client = await connected(t);
  const skills = [await skill('deploy'), await skill('pdf')];
  const copies = new HostCopies(client);
  const before = known(copies, skills);

  // When
  await copies.bring(skills);

  // Then
  const missing = await client.missingCopies(skills.map(({ name, hash }) => ({ name, hash })));
  assert.deepEqual({ before, after: known(copies, skills), missing }, { before: ['unknown', 'unknown'], after: ['there', 'there'], missing: [] });
});

test("a copy that the host has already isn't sent again, by an app that has just started either", async (t) => {
  // Given
  const client = await connected(t);
  const deploy = await skill('deploy');
  await new HostCopies(client).bring([deploy]);
  const { mock } = t.mock.method(client, 'writeCopy');

  // When
  await new HostCopies(client).bring([deploy]);

  // Then
  assert.equal(mock.callCount(), 0);
});

test('a copy that two claudes need at the same time is sent once', async (t) => {
  // Given
  const client = await connected(t);
  const deploy = await skill('deploy');
  const copies = new HostCopies(client);
  const { mock } = t.mock.method(client, 'writeCopy');

  // When
  await Promise.all([copies.bring([deploy]), copies.bring([deploy])]);

  // Then
  assert.equal(mock.callCount(), 1);
});

test('what a host lacks is held up from when the app knows of it, though one copy is sent after the other', async (t) => {
  // Given
  const client = await connected(t);
  const skills = [await skill('deploy'), await skill('pdf')];
  const copies = new HostCopies(client);
  const sending = Promise.withResolvers<void>();
  const { mock } = t.mock.method(client, 'writeCopy', () => {
    sending.resolve();
    return new Promise(() => {});
  });

  // When
  void copies.bring(skills);
  await sending.promise;

  // Then
  assert.deepEqual({ known: known(copies, skills), sent: mock.callCount() }, { known: ['held up', 'held up'], sent: 1 });
});

test("a copy that couldn't be written is held up, and sent again the next time that it's needed", async (t) => {
  // Given
  errorsOf(t);
  const client = await connected(t);
  const skills = [await skill('deploy')];
  const copies = new HostCopies(client);
  t.mock.method(client, 'writeCopy').mock.mockImplementationOnce(() => Promise.reject(new Error('ENOSPC: no space left on device')));

  // When
  await copies.bring(skills);
  const before = known(copies, skills);
  await copies.bring(skills);

  // Then
  assert.deepEqual([before, known(copies, skills)], [['held up'], ['there']]);
});

test("why a copy couldn't be written is logged", async (t) => {
  // Given
  const errors = errorsOf(t);
  const client = await connected(t);
  t.mock.method(client, 'writeCopy', () => Promise.reject(new Error('ENOSPC: no space left on device')));

  // When
  await new HostCopies(client).bring([await skill('deploy')]);

  // Then
  assert.deepEqual(errors(), ["Couldn't copy deploy to build-box: ENOSPC: no space left on device"]);
});

test("a skill that changes as it's sent is held up, in the version that it was to be sent in", async (t) => {
  // Given
  const client = await connected(t);
  const deploy = await skill('deploy');
  const copies = new HostCopies(client);
  fs.writeFileSync(path.join(deploy.path, 'SKILL.md'), 'Changed since.');

  // When
  await copies.bring([deploy]);

  // Then
  assert.deepEqual(known(copies, [deploy]), ['held up']);
});

test("when a host can't say which copies it lacks, those it's known to have count as there, and the others as held up", async (t) => {
  // Given
  errorsOf(t);
  const client = await connected(t);
  const [deploy, pdf] = [await skill('deploy'), await skill('pdf')];
  const copies = new HostCopies(client);
  await copies.bring([deploy]);
  t.mock.method(client, 'missingCopies', () => Promise.reject(new Error('EIO: i/o error')));

  // When
  await copies.bring([deploy, pdf]);

  // Then
  assert.deepEqual(known(copies, [deploy, pdf]), ['there', 'held up']);
});

test("nothing is logged of a host that the app can't reach any more", async (t) => {
  // Given
  const errors = errorsOf(t);
  const client = new TestHostClient(() => Promise.reject(new Error('No route to host')));
  // As it said when the app last reached it.
  t.mock.method(client, 'keepsCopies', () => true);

  // When
  await new HostCopies(client).bring([await skill('deploy')]);

  // Then
  assert.deepEqual(errors(), []);
});

test("a host whose host server is from before it kept copies isn't asked for any", async (t) => {
  // Given
  const client = new TestHostClient(async () => new MockHostServer({ account: new MockClaudeAccount(), withoutCopies: true }));
  t.after(() => client.close());
  await client.connected();
  const { mock } = t.mock.method(client, 'missingCopies');

  // When
  await new HostCopies(client).bring([await skill('deploy')]);

  // Then
  assert.equal(mock.callCount(), 0);
});

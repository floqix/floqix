// Tests for what the claude of a session in a container or on an SSH host has of what you've added to
// Claude (hostSessionCustomizations.main.ts), on a mock of a host server, which has every copy that it's
// asked about (see MockHostServer). What claude is to load there is tested beside SessionCopies.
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
import { TestSessionCustomizations } from './testSessionCustomizations.main.ts';

// The skills in your list, each in its folder.
const SKILLS = ['deploy', 'pdf'].map((name) => {
  const folder = path.join(TempFolder.make(), name);
  fs.mkdirSync(folder);
  fs.writeFileSync(path.join(folder, 'SKILL.md'), `# ${name}`);
  return folder;
});

// What the claude of a session has with what has its ID in off turned off in its project, on a host that
// the app is connected to.
async function customizations(t: TestContext, off: string[]) {
  const client = new TestHostClient(async () => new MockHostServer({ account: new MockClaudeAccount() }));
  t.after(() => client.close());
  await client.connected();
  return TestSessionCustomizations.onHost(SKILLS, off, client);
}

test("claude on a host has a skill from Floqix when it's in your list and on, once it was given it", async (t) => {
  // Given
  const session = await customizations(t, ['skills/deploy']);
  const given = () => ['deploy', 'pdf', 'seed-data'].filter((name) => session.gives(name));
  const before = given();

  // When
  await session.toLoad();

  // Then
  assert.deepEqual([before, given()], [[], ['pdf']]);
});

test("what's off on a host needs no settings but for a plugin, and a connector, which claude can have there without Floqix", async (t) => {
  // Given
  const session = await customizations(t, ['skills/deploy', 'plugins/review@acme', 'mcpServers/github', 'mcpServers/claude.ai Linear']);

  // When
  const settings = session.settings();

  // Then
  assert.deepEqual(settings, { enabledPlugins: { 'review@acme': false }, deniedMcpServers: [{ serverName: 'claude.ai Linear' }] });
});

test('the app keeps the version of each that a claude on a host was given with it, once it has been', async (t) => {
  // Given
  const session = await customizations(t, ['skills/deploy', 'mcpServers/github', 'mcpServers/sentry', 'mcpServers/notes-db']);
  const before = session.kept().versions;

  // When
  await session.toLoad();

  // Then
  assert.deepEqual([before, session.kept().versions], [undefined, { 'skills/pdf': CopyHash.ofFiles(await FolderFiles.read(SKILLS[1])) }]);
});

test('a claude that was given another version than one that starts now would be has not the same', async (t) => {
  // Given
  const now = await customizations(t, []);
  await now.toLoad();
  const kept = now.kept();

  // When
  const same = [kept, { ...kept, versions: { ...kept.versions, 'skills/pdf': 'another' } }].map((each) => now.isSameAs(each));

  // Then
  assert.deepEqual(same, [true, false]);
});

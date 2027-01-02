// Tests for what you've added to Claude that Floqix gives it on a host (addedCustomizations.main.ts),
// with skills of the tests' own, and the plugins and MCP servers of the mocks. npm test runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { CopyHash } from '../../../../../../host/src/copy-hash/copyHash.ts';
import { FolderFiles } from '../../../../../../host/src/folder-files/folderFiles.ts';
import { TempFolder } from '../../../../../../host/src/test-helpers/tempFolder.ts';
import type { Plugin } from '../../../bridge.ts';
import { SkillFolders } from '../../../skill-folders/skillFolders.main.ts';
import { MockClaudeMcpServers } from '../../claude-mcp-servers/mockClaudeMcpServers.main.ts';
import { MockClaudePlugins } from '../../claude-plugins/mockClaudePlugins.main.ts';
import { AddedCustomizations } from './addedCustomizations.main.ts';
import type { AddedCustomizationsSnapshot } from './interfaces/AddedCustomizationsSnapshot.main.ts';

// A plugin that you've installed in Claude Code.
const REVIEW: Plugin = {
  id: 'review@acme',
  name: 'review',
  description: '',
  marketplace: 'acme',
  builtIn: false,
  enabled: true,
  scope: 'user',
  place: 'acme',
  locked: false,
  folder: folderCalled('review'),
  contents: { skills: [], commands: [], agents: [], mcpServers: [], hooks: false },
};

// A folder of the test's own called name, with a SKILL.md in it.
function folderCalled(name: string) {
  const folder = path.join(TempFolder.make(), name);
  fs.mkdirSync(folder);
  fs.writeFileSync(path.join(folder, 'SKILL.md'), `# ${name}`);
  return folder;
}

// What reads the skills in folders.
function reading(folders: string[]) {
  return () => Promise.all(folders.map((folder) => SkillFolders.readSkill(folder)));
}

// A Claude Code with plugins, those you've installed.
function claudePlugins(t: TestContext, plugins = [REVIEW]) {
  const claude = new MockClaudePlugins();
  t.mock.method(claude, 'check', async () => ({ plugins }));
  return claude;
}

// The IDs of the folders in read.
function idsIn(read: AddedCustomizationsSnapshot) {
  return read.folders.map(({ id }) => id);
}

test('your skills, plugins and MCP servers are read, each folder with the hash of its files and the name that a copy of it has', async (t) => {
  // Given
  const deploy = folderCalled('deploy');
  const servers = new MockClaudeMcpServers();
  const added = new AddedCustomizations(reading([deploy]), claudePlugins(t), servers);

  // When
  const read = await added.readWithPlugins();

  // Then
  const [ofDeploy, ofReview] = await Promise.all([deploy, folderCalled('review')].map(async (folder) => CopyHash.ofFiles(await FolderFiles.read(folder))));
  const expected = {
    folders: [
      { id: 'skills/deploy', name: 'deploy', path: deploy, hash: ofDeploy },
      { id: 'plugins/review@acme', name: 'review@acme', path: REVIEW.folder, hash: ofReview },
    ],
    mcpServers: servers.added(),
    problems: {},
    hasPlugins: true,
  };
  assert.deepEqual(read, expected);
});

test("a skill whose folder is gone isn't among them, nor a plugin that's disabled in Claude Code", async (t) => {
  // Given
  const skills = reading([path.join(TempFolder.make(), 'gone'), folderCalled('deploy')]);
  const added = new AddedCustomizations(skills, claudePlugins(t, [{ ...REVIEW, enabled: false }]), new MockClaudeMcpServers());

  // When
  const read = await added.readWithPlugins();

  // Then
  assert.deepEqual(idsIn(read), ['skills/deploy']);
});

test('of two skills whose folders have one name, only the one that you added last is there', async (t) => {
  // Given
  const [first, last] = [folderCalled('deploy'), folderCalled('deploy')];
  const added = new AddedCustomizations(reading([first, last]), claudePlugins(t), new MockClaudeMcpServers());

  // When
  const { folders } = await added.read();

  // Then
  assert.deepEqual(folders.map((folder) => folder.path), [last]);
});

test("why a skill can't be copied is there in place of its folder", async (t) => {
  // Given
  const [deploy, model] = [folderCalled('deploy'), folderCalled('model')];
  fs.symlinkSync(TempFolder.make(), path.join(model, 'weights'), 'junction');
  const added = new AddedCustomizations(reading([deploy, model]), claudePlugins(t), new MockClaudeMcpServers());

  // When
  const read = await added.read();

  // Then
  const problems = { 'skills/model': "It has a link that can't be copied: weights. Replace the link with what it leads to." };
  assert.deepEqual({ ids: idsIn(read), problems: read.problems }, { ids: ['skills/deploy'], problems });
});

test("those who ask while they're being read share what comes of it", async (t) => {
  // Given
  const skills = t.mock.fn(reading([folderCalled('deploy')]));
  const added = new AddedCustomizations(skills, claudePlugins(t), new MockClaudeMcpServers());

  // When
  await Promise.all([added.read(), added.read()]);
  await added.read();

  // Then
  assert.equal(skills.mock.callCount(), 2);
});

test('what was last read has your plugins only once Claude Code has said which you have', async (t) => {
  // Given
  const added = new AddedCustomizations(reading([folderCalled('deploy')]), claudePlugins(t), new MockClaudeMcpServers());
  const last = () => {
    const read = added.last();
    return read && { ids: idsIn(read), hasPlugins: read.hasPlugins };
  };

  // When
  const states = [last()];
  await added.read();
  states.push(last());
  await added.askForPlugins();
  await added.read();
  states.push(last());

  // Then
  assert.deepEqual(states, [
    undefined,
    { ids: ['skills/deploy'], hasPlugins: false },
    { ids: ['skills/deploy', 'plugins/review@acme'], hasPlugins: true },
  ]);
});

test('who waits for your plugins gets them, though what was being read is from before Claude Code said which you have', async (t) => {
  // Given
  const started = Promise.withResolvers<void>();
  const skills = reading([folderCalled('deploy')]);
  const added = new AddedCustomizations(() => started.promise.then(skills), claudePlugins(t), new MockClaudeMcpServers());
  void added.read();
  const asked = added.askForPlugins();

  // When
  const waiting = added.readWithPlugins();
  await asked;
  started.resolve();
  const read = await waiting;

  // Then
  assert.deepEqual(idsIn(read), ['skills/deploy', 'plugins/review@acme']);
});

test("who waits for your plugins gets the rest when Claude Code can't say which you have", async (t) => {
  // Given
  const claude = new MockClaudePlugins();
  t.mock.method(claude, 'check', async () => ({ problem: "Claude Code couldn't start: spawn EBUSY" }));
  const added = new AddedCustomizations(reading([folderCalled('deploy')]), claude, new MockClaudeMcpServers());

  // When
  const read = await added.readWithPlugins();

  // Then
  assert.deepEqual({ ids: idsIn(read), hasPlugins: read.hasPlugins }, { ids: ['skills/deploy'], hasPlugins: false });
});

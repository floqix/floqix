// Tests for what you've added to Claude that Floqix copies (addedCustomizations.main.ts), with skills
// of the tests' own, and the plugins and MCP servers of the mocks.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { TempFolder } from '../../../../../../host/src/test-helpers/tempFolder.ts';
import type { Plugin } from '../../../../lib/bridge.ts';
import { SkillFolders } from '../../../../lib/skill-folders/skillFolders.main.ts';
import { MockClaudeMcpServers } from '../claude-mcp-servers/mockClaudeMcpServers.main.ts';
import { MockClaudePlugins } from '../claude-plugins/mockClaudePlugins.main.ts';
import { AddedCustomizations } from './addedCustomizations.main.ts';
import { SkillCustomization } from './customization/skillCustomization.main.ts';
import { ListedPlugins } from './listedPlugins.main.ts';

// The plugin that you've installed in Claude Code.
const PLUGIN: Plugin = {
  id: 'review@acme',
  name: 'review',
  description: '',
  marketplace: 'acme',
  builtIn: false,
  enabled: true,
  scope: 'user',
  place: 'acme',
  locked: false,
  folder: '/home/sam/plugins/review',
  contents: { skills: [], commands: [], agents: [], mcpServers: [], hooks: false },
};

// The IDs of the MCP servers of the mock.
const MCP_SERVERS = ['mcpServers/github', 'mcpServers/sentry', 'mcpServers/notes-db'];

// A skill called name, in a folder of the test's own.
function skillFolder(name: string) {
  const folder = path.join(TempFolder.make(), name);
  fs.mkdirSync(folder);
  fs.writeFileSync(path.join(folder, 'SKILL.md'), '');
  return folder;
}

// What reads the skills in folders.
function reading(folders: string[]) {
  return () => Promise.all(folders.map((folder) => SkillFolders.readSkill(folder)));
}

// Claude Code's plugins, with the one you've installed.
function listedPlugins(t: TestContext) {
  const claude = new MockClaudePlugins();
  t.mock.method(claude, 'check', async () => ({ plugins: [PLUGIN] }));
  return new ListedPlugins(claude);
}

test('your skills, plugins and MCP servers are read, but not a skill whose folder is gone', async (t) => {
  // Given
  const plugins = listedPlugins(t);
  const added = new AddedCustomizations(reading([skillFolder('deploy'), path.join(TempFolder.make(), 'gone')]), plugins, new MockClaudeMcpServers());

  // When
  const read = await added.readWithPlugins();

  // Then
  assert.deepEqual(read.map(({ id }) => id), ['skills/deploy', 'plugins/review@acme', ...MCP_SERVERS]);
});

test('of two skills whose folders have one name, only the one that you added last is copied', async (t) => {
  // Given
  const [first, last] = [skillFolder('deploy'), skillFolder('deploy')];
  const added = new AddedCustomizations(reading([first, last]), listedPlugins(t), new MockClaudeMcpServers());

  // When
  const [skill, ...others] = await added.read();

  // Then
  assert.deepEqual([skill, others.map(({ id }) => id)], [new SkillCustomization(last), MCP_SERVERS]);
});

test("those who ask while they're being read share what comes of it", async (t) => {
  // Given
  const skills = t.mock.fn(reading([skillFolder('deploy')]));
  const added = new AddedCustomizations(skills, listedPlugins(t), new MockClaudeMcpServers());

  // When
  await Promise.all([added.read(), added.read()]);
  await added.read();

  // Then
  assert.equal(skills.mock.callCount(), 2);
});

test('what was last read has your plugins only once Claude Code has said which you have', async (t) => {
  // Given
  const plugins = listedPlugins(t);
  const added = new AddedCustomizations(reading([skillFolder('deploy')]), plugins, new MockClaudeMcpServers());
  const state = () => ({ last: added.last().map(({ id }) => id), hasRead: added.hasRead(), hasPlugins: added.hasPlugins() });

  // When
  const states = [state()];
  await added.read();
  states.push(state());
  await plugins.askAgain();
  await added.read();
  states.push(state());

  // Then
  assert.deepEqual(states, [
    { last: [], hasRead: false, hasPlugins: false },
    { last: ['skills/deploy', ...MCP_SERVERS], hasRead: true, hasPlugins: false },
    { last: ['skills/deploy', 'plugins/review@acme', ...MCP_SERVERS], hasRead: true, hasPlugins: true },
  ]);
});

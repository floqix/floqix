// Tests for the .floqix folder of a project (projectFloqixFolder.main.ts), on the local machine
// and on a host, whose host server runs in the test's process (see TestHostServer), or is a mock
// of one from before it could make such a folder (see MockHostServer). How the folder itself is
// written is tested beside FloqixFolder, in app/host/src/floqix-folder/.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { Testing } from '../../../../../../host/src/testing.ts';
import type { ConnectCommand } from '../../../../lib/hostServerConnection.main.ts';
import { TestHostClient } from '../../../../lib/host-clients/host-client/testHostClient.main.ts';
import { MockAccount } from '../../../../lib/mockAccount.main.ts';
import { MockHostServer } from '../../../../lib/mock-host-server/mockHostServer.main.ts';
import { TestHostServer } from '../../../../lib/testHostServer.main.ts';
import { McpServerCustomization } from './customization/mcpServerCustomization.main.ts';
import { PluginCustomization } from './customization/pluginCustomization.main.ts';
import { SkillCustomization } from './customization/skillCustomization.main.ts';
import { ProjectFloqixFolder } from './projectFloqixFolder.main.ts';

// A skill called name, whose SKILL.md says text, in a folder of the test's own.
function skillFolder(name: string, text = '') {
  const folder = path.join(Testing.tempFolder(), name);
  fs.mkdirSync(folder);
  fs.writeFileSync(path.join(folder, 'SKILL.md'), text);
  return folder;
}

// What the file at its path (at) in the .floqix folder of project holds.
function read(project: string, ...at: string[]) {
  return fs.readFileSync(path.join(project, '.floqix', ...at), 'utf8');
}

// The app's client of a host, whose host server open joins it to, offline until it connects.
function clientOf(t: TestContext, open: () => Promise<ConnectCommand>) {
  const client = new TestHostClient(open);
  t.after(() => client.close());
  return client;
}

// What the app logs as errors in the test, which are then not printed.
function errorsOf(t: TestContext) {
  const { mock } = t.mock.method(console, 'error', () => {});
  return () => mock.calls.map((call) => String(call.arguments[0]));
}

test('a project on the local machine gets a copy of each skill, plugin and MCP server', async () => {
  // Given
  const project = Testing.tempFolder();
  const customizations = [
    new SkillCustomization(skillFolder('deploy', '# Deploy')),
    new PluginCustomization('review@acme', skillFolder('review', '# Review')),
    new McpServerCustomization({ name: 'notes', config: { command: 'notes' } }),
  ];

  // When
  await new ProjectFloqixFolder(project).copyMissing(customizations);

  // Then
  const copies = [read(project, 'skills', 'deploy', 'SKILL.md'), read(project, 'plugins', 'review@acme', 'SKILL.md'), JSON.parse(read(project, '.mcp.json'))];
  assert.deepEqual(copies, ['# Deploy', '# Review', { mcpServers: { notes: { command: 'notes' } } }]);
});

test('a project gets its folder with nothing to copy too', async () => {
  // Given
  const project = Testing.tempFolder();

  // When
  await new ProjectFloqixFolder(project).copyMissing([]);

  // Then
  assert.match(read(project, 'CLAUDE.md'), /DO NOT modify this directory/);
});

test('a skill that changes after it was copied is not copied again', async () => {
  // Given
  const project = Testing.tempFolder();
  const folder = new ProjectFloqixFolder(project);
  const skill = skillFolder('deploy', 'Before');
  await folder.copyMissing([new SkillCustomization(skill)]);
  fs.writeFileSync(path.join(skill, 'SKILL.md'), 'After');

  // When
  await folder.copyMissing([new SkillCustomization(skill)]);

  // Then
  assert.equal(read(project, 'skills', 'deploy', 'SKILL.md'), 'Before');
});

test('a skill added anew replaces the copy by its name', async () => {
  // Given
  const project = Testing.tempFolder();
  const folder = new ProjectFloqixFolder(project);
  await folder.copyMissing([new SkillCustomization(skillFolder('deploy', 'Before'))]);

  // When
  await folder.copy([new SkillCustomization(skillFolder('deploy', 'After'))]);

  // Then
  assert.equal(read(project, 'skills', 'deploy', 'SKILL.md'), 'After');
});

test('copies asked for at once are written one after another, so none is lost', async () => {
  // Given
  const project = Testing.tempFolder();
  const folder = new ProjectFloqixFolder(project);
  const names = ['github', 'notes', 'sentry'];

  // When
  await Promise.all(names.map((name) => folder.copy([new McpServerCustomization({ name, config: { command: name } })])));

  // Then
  assert.deepEqual(Object.keys(JSON.parse(read(project, '.mcp.json')).mcpServers), names);
});

test("a skill that can't be copied is logged, and the rest are copied", async (t) => {
  // Given
  const project = Testing.tempFolder();
  const errors = errorsOf(t);
  const big = skillFolder('big');
  fs.writeFileSync(path.join(big, 'model.bin'), Buffer.alloc(20 * 1024 * 1024 + 1));

  // When
  await new ProjectFloqixFolder(project).copyMissing([new SkillCustomization(big), new SkillCustomization(skillFolder('deploy'))]);

  // Then
  const expected = { copied: ['deploy'], errors: [`Couldn't copy big to .floqix in ${project}: Its files come to more than 20 MB, the most Floqix copies.`] };
  assert.deepEqual({ copied: fs.readdirSync(path.join(project, '.floqix', 'skills')), errors: errors() }, expected);
});

test("a project whose folder isn't there is logged, and not made", async (t) => {
  // Given
  const project = path.join(Testing.tempFolder(), 'gone');
  const errors = errorsOf(t);

  // When
  await new ProjectFloqixFolder(project).copyMissing([]);

  // Then
  assert.deepEqual({ there: fs.existsSync(project), errors: errors() }, { there: false, errors: [`Couldn't make .floqix in ${project}: There's no folder at ${project}.`] });
});

test('a project on a host gets its copies there', async (t) => {
  // Given
  const server = await TestHostServer.start();
  t.after(() => server.stop());
  const client = clientOf(t, () => server.connectCommand());
  await client.connected();

  // When
  await new ProjectFloqixFolder(server.folder, client).copyMissing([new SkillCustomization(skillFolder('deploy', '# Deploy'))]);

  // Then
  assert.equal(read(server.folder, 'skills', 'deploy', 'SKILL.md'), '# Deploy');
});

test("a project on a host the app can't reach is left as it is, with nothing logged", async (t) => {
  // Given
  const project = Testing.tempFolder();
  const errors = errorsOf(t);
  const client = clientOf(t, () => Promise.reject(new Error('No route to host')));

  // When
  await new ProjectFloqixFolder(project, client).copyMissing([new SkillCustomization(skillFolder('deploy'))]);

  // Then
  assert.deepEqual({ made: fs.readdirSync(project), errors: errors() }, { made: [], errors: [] });
});

test('a project on a host whose host server is from before it could make the folder gets none, with nothing logged', async (t) => {
  // Given
  const errors = errorsOf(t);
  const client = clientOf(t, async () => new MockHostServer({ account: new MockAccount(), old: true }));
  await client.connected();

  // When
  await new ProjectFloqixFolder('/workspace/garden', client).copy([new SkillCustomization(skillFolder('deploy'))]);

  // Then
  assert.deepEqual(errors(), []);
});

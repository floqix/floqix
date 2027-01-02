// Tests for taking out what versions 1.11.0 and 1.12.0 of the app copied to a project's .floqix folder
// (projectFloqixFolder.main.ts), on the local machine and on a host, whose host server runs in the test's
// process (see TestHostServer). What goes from the folder and what stays is tested beside FloqixFolder,
// in app/host/src/floqix-folder/.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { FloqixFolder } from '../../../../../host/src/floqix-folder/floqixFolder.ts';
import { TempFolder } from '../../../../../host/src/test-helpers/tempFolder.ts';
import { TestHostClient } from '../../host-clients/host-client/testHostClient.main.ts';
import { MockHostServer } from '../../mock-host-server/mockHostServer.main.ts';
import { MockClaudeAccount } from '../../mockClaudeAccount.main.ts';
import { TestHostServer } from '../../test-host-server/testHostServer.main.ts';
import { ProjectFloqixFolder } from './projectFloqixFolder.main.ts';

// The app that the tests are, by its ID.
const APP = 'this-app';

// A project with a copy of a skill in its .floqix folder, as an earlier version of the app left it there.
async function projectWithCopy() {
  const project = TempFolder.make();
  const files = [{ path: 'SKILL.md', data: Buffer.from('# Deploy').toString('base64'), executable: false }];
  await new FloqixFolder(project, APP).write({ skills: [{ name: 'deploy', files }], plugins: [], mcpServers: [] });
  return project;
}

// What the app logs as errors in the test, which are then not printed.
function errorsOf(t: TestContext) {
  const { mock } = t.mock.method(console, 'error', () => {});
  return () => mock.calls.map((call) => String(call.arguments[0]));
}

test('a project on the local machine has its .floqix folder taken out', async () => {
  // Given
  const project = await projectWithCopy();

  // When
  await new ProjectFloqixFolder(project, APP).clear();

  // Then
  assert.deepEqual(fs.readdirSync(project), []);
});

test('a project on a host has its .floqix folder taken out there', async (t) => {
  // Given
  const server = await TestHostServer.start();
  t.after(() => server.stop());
  const client = new TestHostClient(() => server.connectCommand());
  t.after(() => client.close());
  await client.connected();
  const project = await projectWithCopy();

  // When
  await new ProjectFloqixFolder(project, APP, client).clear();

  // Then
  assert.deepEqual(fs.readdirSync(project), []);
});

test("a project on a host whose host server is from before it could do that is left as it is, with nothing logged", async (t) => {
  // Given
  const errors = errorsOf(t);
  const client = new TestHostClient(async () => new MockHostServer({ account: new MockClaudeAccount(), withoutCopies: true }));
  t.after(() => client.close());
  await client.connected();
  const { mock } = t.mock.method(client, 'clearFloqixFolder');

  // When
  await new ProjectFloqixFolder('/workspace/garden', APP, client).clear();

  // Then
  assert.deepEqual({ asked: mock.callCount(), errors: errors() }, { asked: 0, errors: [] });
});

test("why a project's folder can't be cleared is logged", async (t) => {
  // Given
  const errors = errorsOf(t);
  const project = TempFolder.make();
  fs.mkdirSync(path.join(project, '.floqix'));
  fs.symlinkSync(TempFolder.make(), path.join(project, '.floqix', 'skills'), 'junction');

  // When
  await new ProjectFloqixFolder(project, APP).clear();

  // Then
  assert.deepEqual(errors(), [`Couldn't clear .floqix in ${project}: .floqix/skills is a link, so Floqix writes nothing there.`]);
});

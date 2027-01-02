// Tests for the host server on the local machine (realLocalHostServer.main.ts), a real one that
// this Node runs, and the mock claude that the host server's own tests run (see
// MockClaudeProgram), started as the app has it start claude. npm test runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { TempFolder } from '../../../../../../host/src/test-helpers/tempFolder.ts';
import { Wait } from '../../../../../../host/src/test-helpers/wait.ts';
import { HostClaudeCli } from '../../host-client/host-claude-cli/hostClaudeCli.main.ts';
import { HostConnection } from '../../host-client/host-connection/hostConnection.main.ts';
import { HostProcessNames } from '../../hostProcessNames.main.ts';
import { HostServerConnection, type ConnectCommand } from '../../../hostServerConnection.main.ts';
import { RealLocalHostServer } from './realLocalHostServer.main.ts';

const HOST = path.join(import.meta.dirname, '..', '..', '..', '..', '..', '..', 'host', 'src');
const MOCK_CLAUDE = path.join(HOST, 'host-server', 'claude-cli', 'mock-claude-cli', 'mockClaudeProgram.ts');
const NAMES = new HostProcessNames('0123abcd');

// What the mock claude is run with: the test's own environment, each variable in it that's
// set, and FLOWER.
const ENV = Object.fromEntries(Object.entries(process.env).filter((entry): entry is [string, string] => entry[1] !== undefined));
const CLAUDE = { program: process.execPath, env: { ...ENV, FLOWER: 'poppy' } };

// A claude that a chat works with through a host server of its own, once it has started, with
// what it prints, that host server, and what the app talks to it through each time it starts.
// Both end when the test does.
async function chatClaude(t: TestContext) {
  const folder = TempFolder.make();
  const server = new RealLocalHostServer(path.join(HOST, 'main.ts'), path.join(folder, 'host-server'));
  const commands: ConnectCommand[] = [];
  const open = async () => {
    const command = await server.start();
    commands.push(command);
    return HostServerConnection.open(command, 'local-machine');
  };
  const connection = new HostConnection(HostConnection.LOCAL_MACHINE, open, NAMES);
  t.after(async () => {
    await connection.close();
    await server.ended();
    fs.rmSync(folder, { recursive: true, force: true, maxRetries: 10 });
  });
  connection.connect();
  const claude = new HostClaudeCli(connection, NAMES.newName('tab1'), [MOCK_CLAUDE], folder, { claude: CLAUDE });
  const printed: string[] = [];
  claude.on('stdout', (text) => printed.push(text));
  await Wait.until(() => printed.length > 0 && claude.pid() !== undefined);
  return { claude, printed, server, commands };
}

test('a claude on the local machine runs in the environment the app gives', async (t) => {
  // Given
  const { claude, printed } = await chatClaude(t);

  // When
  claude.write('env FLOWER\n');
  await Wait.until(() => printed.join('').includes('"env"'));

  // Then
  assert.match(printed.join(''), /\{"env":"poppy"\}/);
});

test('a claude on the local machine has the ID of its process, for the app to measure it by', async (t) => {
  // Given
  const { claude } = await chatClaude(t);

  // When
  const signal = () => process.kill(claude.pid() ?? -1, 0);

  // Then
  assert.doesNotThrow(signal);
});

test("a claude on the local machine can't outlive the app", async (t) => {
  // Given
  const { claude } = await chatClaude(t);

  // When
  const canOutlive = claude.canOutliveApp();

  // Then
  assert.equal(canOutlive, false);
});

test('a claude on the local machine ends once the app closes its host server', async (t) => {
  // Given
  const { claude, server, commands } = await chatClaude(t);
  const pid = claude.pid() ?? -1;

  // When
  commands[0]?.kill();
  await server.ended();

  // Then
  assert.throws(() => process.kill(pid, 0), { code: 'ESRCH' });
});

test('a claude on the local machine says so when its host server stops', async (t) => {
  // Given
  const { claude, commands } = await chatClaude(t);
  const failed = new Promise<Error>((resolve) => claude.once('error', resolve));

  // When
  commands[0]?.kill();
  const error = await failed;

  // Then
  assert.equal(error.message, "claude exited as Floqix's host server stopped.");
});

test("a claude on the local machine says so when its host server can't start", async (t) => {
  // Given
  const connection = new HostConnection(HostConnection.LOCAL_MACHINE, () => Promise.reject(new Error('It has no file.')), NAMES);
  t.after(() => connection.close());
  const claude = new HostClaudeCli(connection, NAMES.newName('tab1'), [], undefined, { claude: CLAUDE });
  const failed = new Promise<Error>((resolve) => claude.once('error', resolve));

  // When
  connection.connect();
  const error = await failed;

  // Then
  assert.equal(error.message, "Floqix's host server couldn't start on your local machine: It has no file.");
});

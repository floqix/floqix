// ClaudeInstaller, against a real host server in the test's process (see TestHostServer),
// which runs a program of the test's in the place of Claude Code's installer, one that
// prints what the installer does, and installs nothing.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import type { Host } from '../../bridge.ts';
import { HostConnection } from '../../host-connection/hostConnection.main.ts';
import { HostProcessNames } from '../../hostProcessNames.main.ts';
import { HostServerConnection } from '../../hostServerConnection.main.ts';
import { TestHostServer } from '../../testHostServer.main.ts';
import { ClaudeInstaller } from './claudeInstaller.main.ts';

const HOST: Host = { id: 1, name: 'build-box', address: 'build-box', reach: 'localhost' };

// What the installer prints on stdout before it installs Claude Code.
const SETTING_UP = 'Setting up Claude Code...\n\nChecking installation…\nInstalling Claude Code native build stable…\n';

// An installer that prints stdout and stderr, and exits with code.
function installerThat({ stdout = '', stderr = '', code }: { stdout?: string; stderr?: string; code: number }) {
  const program = `process.stdout.write(${JSON.stringify(stdout)}); process.stderr.write(${JSON.stringify(stderr)}); process.exitCode = ${code};`;
  return [process.execPath, '-e', program];
}

// Installs Claude Code on a host whose host server runs installer, and gives how it came
// out. All of it ends once the test is done.
async function installWith(t: TestContext, installer: string[]) {
  const server = await TestHostServer.start(installer);
  t.after(() => server.stop());
  const connection = new HostConnection(HOST, async () => HostServerConnection.open(await server.connectCommand()), new HostProcessNames('0123abcd'));
  t.after(() => connection.close());
  connection.connect();
  return new ClaudeInstaller(connection).outcome();
}

test('has no problem to tell once the installer has installed Claude Code', async (t) => {
  // Given
  const installer = installerThat({ stdout: `${SETTING_UP}✔ Claude Code successfully installed!\n`, code: 0 });

  // When
  const problem = await installWith(t, installer);

  // Then
  assert.equal(problem, undefined);
});

test("says why Claude Code couldn't be downloaded, as the last line on stderr does", async (t) => {
  // Given
  const stderr = "curl: (6) Could not resolve host: claude.ai\ncurl: (7) Failed to connect to claude.ai port 443 after 2 ms: Couldn't connect to server\n";
  const installer = installerThat({ stderr, code: 7 });

  // When
  const problem = await installWith(t, installer);

  // Then
  assert.equal(problem, "Couldn't install Claude Code there: curl: (7) Failed to connect to claude.ai port 443 after 2 ms: Couldn't connect to server");
});

test("says why Claude Code couldn't be installed, as the installer prints it on stdout", async (t) => {
  // Given
  const failed = "✘ Couldn't install Claude Code\n\nENOTDIR: not a directory, mkdir '/home/claude/.local/share/claude/versions'\n\n\nTry running with --force to override checks\n";
  const installer = installerThat({ stdout: `${SETTING_UP}${failed}`, code: 1 });

  // When
  const problem = await installWith(t, installer);

  // Then
  assert.equal(problem, "Couldn't install Claude Code there: ENOTDIR: not a directory, mkdir '/home/claude/.local/share/claude/versions'");
});

test('says that the installer ended early when it gave no reason', async (t) => {
  // Given
  const installer = installerThat({ stdout: SETTING_UP, code: 1 });

  // When
  const problem = await installWith(t, installer);

  // Then
  assert.equal(problem, "Couldn't install Claude Code there: its installer ended before it had finished.");
});

// ClaudeInstaller, against a real host server in the test's process (see TestHostServer),
// which runs a mock of Claude Code's installer that prints what the real one does, and
// against a mock of one from before it could install Claude Code (see MockHostServer).
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { MockClaudeInstaller } from '../../../../../host/src/claude-installer/mock-claude-installer/mockClaudeInstaller.ts';
import type { Host } from '../../bridge.ts';
import { HostConnection } from '../../host-connection/hostConnection.main.ts';
import { HostProcessNames } from '../../hostProcessNames.main.ts';
import { HostServerConnection } from '../../hostServerConnection.main.ts';
import { MockAccount } from '../../mockAccount.main.ts';
import { MockHostServer } from '../../mock-host-server/mockHostServer.main.ts';
import { TestHostServer } from '../../testHostServer.main.ts';
import { ClaudeInstaller } from './claudeInstaller.main.ts';

const CONTAINER: Host = { id: 1, name: 'build-box', address: 'build-box', reach: 'localhost' };
const SSH_HOST: Host = { ...CONTAINER, linux: { user: 'dev', port: 2201 } };

// What the installer prints on stdout before it installs Claude Code.
const SETTING_UP = 'Setting up Claude Code...\n\nChecking installation…\nInstalling Claude Code native build stable…\n';

// Installs Claude Code on host, whose host server open connects to, and gives how it came
// out. The connection closes once the test t is done.
function installOn(t: TestContext, host: Host, open: () => Promise<HostServerConnection>) {
  const connection = new HostConnection(host, open, new HostProcessNames('0123abcd'));
  t.after(() => connection.close());
  connection.connect();
  return new ClaudeInstaller(connection).outcome();
}

// The same in a container whose host server runs installer.
async function installWith(t: TestContext, installer: MockClaudeInstaller) {
  const server = await TestHostServer.start(installer);
  t.after(() => server.stop());
  return installOn(t, CONTAINER, async () => HostServerConnection.open(await server.connectCommand(), 'container'));
}

// The same on host, whose host server is from before it could install Claude Code.
function installOnOutdated(t: TestContext, host: Host) {
  return installOn(t, host, () => HostServerConnection.open(new MockHostServer({ account: new MockAccount(), old: true }), host.linux ? 'ssh-host' : 'container'));
}

test('has no problem to tell once the installer has installed Claude Code', async (t) => {
  // Given
  const installer = new MockClaudeInstaller({ stdout: `${SETTING_UP}✔ Claude Code successfully installed!\n`, code: 0 });

  // When
  const problem = await installWith(t, installer);

  // Then
  assert.equal(problem, undefined);
});

test("says why Claude Code couldn't be downloaded, as the last two lines on stderr do", async (t) => {
  // Given
  const stderr = 'curl: (6) Could not resolve host: downloads.claude.ai\ncurl: (22) The requested URL returned error: 503\nDownload failed\n';
  const installer = new MockClaudeInstaller({ stderr, code: 1 });

  // When
  const problem = await installWith(t, installer);

  // Then
  assert.equal(problem, "Couldn't install Claude Code there: curl: (22) The requested URL returned error: 503. Download failed");
});

test("joins the installer's last two lines as sentences", async (t) => {
  // Given
  const stderr = 'Failed to get a valid version from downloads.claude.ai (got unexpected content).\nThis can happen if the download service is unreachable.\n';
  const installer = new MockClaudeInstaller({ stderr, code: 1 });

  // When
  const problem = await installWith(t, installer);

  // Then
  assert.equal(problem, "Couldn't install Claude Code there: Failed to get a valid version from downloads.claude.ai (got unexpected content). This can happen if the download service is unreachable.");
});

test("says that the host's disk is full when what was downloaded couldn't be written", async (t) => {
  // Given
  const installer = new MockClaudeInstaller({ stderr: 'curl: (23) Failure writing output to destination\nDownload failed\n', code: 1 });

  // When
  const problem = await installWith(t, installer);

  // Then
  assert.equal(problem, "Couldn't install Claude Code there: the host's disk is full. Make some room on it, then try again.");
});

test("says that the host's disk is full when Claude Code couldn't be set up for it", async (t) => {
  // Given
  const failed = "✘ Couldn't install Claude Code\n\nENOSPC: no space left on device, write\n";
  const installer = new MockClaudeInstaller({ stdout: `${SETTING_UP}${failed}`, code: 1 });

  // When
  const problem = await installWith(t, installer);

  // Then
  assert.equal(problem, "Couldn't install Claude Code there: the host's disk is full. Make some room on it, then try again.");
});

test("says why Claude Code couldn't be installed, as the installer prints it on stdout", async (t) => {
  // Given
  const failed = "✘ Couldn't install Claude Code\n\nENOTDIR: not a directory, mkdir '/home/claude/.local/share/claude/versions'\n\n\nTry running with --force to override checks\n";
  const installer = new MockClaudeInstaller({ stdout: `${SETTING_UP}${failed}`, code: 1 });

  // When
  const problem = await installWith(t, installer);

  // Then
  assert.equal(problem, "Couldn't install Claude Code there: ENOTDIR: not a directory, mkdir '/home/claude/.local/share/claude/versions'");
});

test('says that the installer ended early when it gave no reason', async (t) => {
  // Given
  const installer = new MockClaudeInstaller({ stdout: SETTING_UP, code: 1 });

  // When
  const problem = await installWith(t, installer);

  // Then
  assert.equal(problem, "Couldn't install Claude Code there: its installer ended before it had finished.");
});

test('an SSH host whose host server is too old to install Claude Code says how to update it', async (t) => {
  // Given
  const host = SSH_HOST;

  // When
  const problem = await installOnOutdated(t, host);

  // Then
  assert.equal(problem, 'The host server on build-box is too old to install Claude Code. To update it, wait until Claude is done there, then add the host again from New project, at the same address, on port 2201.');
});

test('a container too old to install Claude Code says how to update it', async (t) => {
  // Given
  const host = CONTAINER;

  // When
  const problem = await installOnOutdated(t, host);

  // Then
  assert.equal(problem, 'The container build-box is too old to install Claude Code. To update it, recreate the container from the latest image.');
});

test("is downloading Anthropic's installer until the host server says it has", () => {
  // Given
  const printed = '';

  // When
  const stage = ClaudeInstaller.stageOf(printed);

  // Then
  assert.equal(stage, 'installer');
});

test('is downloading Claude Code once the host server says it has downloaded the installer', () => {
  // Given
  const printed = "Downloaded Anthropic's installer.\n";

  // When
  const stage = ClaudeInstaller.stageOf(printed);

  // Then
  assert.equal(stage, 'claude-code');
});

test('is setting the claude command up once the installer says so', () => {
  // Given
  const printed = `Downloaded Anthropic's installer.\n${SETTING_UP}`;

  // When
  const stage = ClaudeInstaller.stageOf(printed);

  // Then
  assert.equal(stage, 'set-up');
});

test('goes from the installer straight to setting Claude Code up on a host server from before it said it had downloaded the installer', () => {
  // Given
  const printed = SETTING_UP;

  // When
  const stage = ClaudeInstaller.stageOf(printed);

  // Then
  assert.equal(stage, 'set-up');
});

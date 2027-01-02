// Tests for what updates the host server, from archives of their own, whose server and
// installer are mocks. scripts/container/check.ts and scripts/ssh-host/check.ts update a real one
// for real, in a container and on an SSH host.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { pathToFileURL } from 'node:url';
import { TempFolder } from '../../../test-helpers/tempFolder.ts';
import { RealHostServerUpdater } from './realHostServerUpdater.ts';

// An update runs curl, gzip, tar and sh, which every host has. The toolbox has no curl, so there
// these skip, and run in the container (see scripts/container/check.ts), as they do on Windows,
// where the host server updates nothing.
const NEEDS_HOST = { skip: process.platform === 'win32' || Boolean(spawnSync('curl', ['--version']).error) };

// A server that answers the hello of the update that tries it out, and one that rejects it, as
// one that speaks another protocol does.
const ANSWERS = "console.log('{\"id\":1,\"result\":{\"protocol\":1}}');";
const REJECTS = "console.log('{\"id\":1,\"error\":{\"message\":\"Update the app.\"}}');";

// One that answers it too, and writes to its data folder as it starts.
const WRITES = `require('node:fs').writeFileSync(\`\${process.env.HOST_SERVER_DATA}/written\`, ''); ${ANSWERS}`;

// What it says when what it downloaded isn't what the website has.
const CORRUPTED = "Couldn't download the latest version of the host server: the downloaded file is corrupted. Check the host's internet connection, then try again.";

// The URL of an archive with version of the host server, whose main program (main) and installers,
// one for each kind of host, are mocks. Each installer leaves a file named for its kind beside
// the archive, holding the version it installed, and then does what fails says, in sh.
function archiveOf(version: string, { main = ANSWERS, fails = '' } = {}) {
  const files = TempFolder.make();
  const folder = TempFolder.make();
  fs.mkdirSync(path.join(files, 'src'));
  fs.writeFileSync(path.join(files, 'version'), version);
  fs.writeFileSync(path.join(files, 'src', 'main.ts'), main);
  for (const kind of ['container', 'ssh-host']) {
    fs.mkdirSync(path.join(files, 'packaging', kind), { recursive: true });
    fs.writeFileSync(path.join(files, 'packaging', kind, 'install.sh'), `cp "$(dirname "$0")/../../version" "${folder}/${kind}"\n${fails}\n`);
  }
  const archive = path.join(folder, 'host-server.tar.gz');
  execFileSync('tar', ['-czf', archive, '-C', files, '.']);
  return pathToFileURL(archive).href;
}

// What the installers of archive have installed, by the kind of host each is for.
function installedFrom(archive: string) {
  const folder = path.dirname(new URL(archive).pathname);
  const kinds = ['container', 'ssh-host'].filter((kind) => fs.existsSync(path.join(folder, kind)));
  return Object.fromEntries(kinds.map((kind) => [kind, fs.readFileSync(path.join(folder, kind), 'utf8')]));
}

// The URL of a page that a proxy answers with in place of an archive.
function proxyPage() {
  const page = path.join(TempFolder.make(), 'host-server.tar.gz');
  fs.writeFileSync(page, '<!doctype html><title>Sign in to the network</title>');
  return pathToFileURL(page).href;
}

// The URL of an archive with a byte that has changed on the way. tar would extract all that's in
// it before it failed, and here that takes the permission to delete anything from the folder it
// extracts into, as garbage in a corrupted archive can.
function corruptedArchive() {
  const files = TempFolder.make();
  const archive = path.join(TempFolder.make(), 'host-server.tar.gz');
  fs.writeFileSync(path.join(files, 'version'), '1.7.0');
  fs.chmodSync(files, 0o500);
  execFileSync('tar', ['-czf', archive, '-C', files, '--no-recursion', '.', 'version']);
  const bytes = fs.readFileSync(archive);
  // The archive ends with gzip's checksum and its size, 4 bytes each.
  bytes[bytes.length - 8] ^= 0xff;
  fs.writeFileSync(archive, bytes);
  return pathToFileURL(archive).href;
}

// What updates a server of version 1.6.7, on kind, to the version in archive.
function updaterTo(archive: string, kind = 'container', restart = () => {}) {
  return new RealHostServerUpdater({ archive, kind, version: '1.6.7', restart, log: () => {} });
}

// Has the folder that this program's environment variable names, its temporary folder or its data
// folder, be one of the test t's own, and gives it.
function ownFolder(t: TestContext, variable: string) {
  const before = process.env[variable];
  const folder = TempFolder.make();
  process.env[variable] = folder;
  t.after(() => {
    if (before === undefined) delete process.env[variable];
    else process.env[variable] = before;
  });
  return folder;
}

test('installs the latest version with its installer for the container, in the container', NEEDS_HOST, async () => {
  // Given
  const archive = archiveOf('1.7.0');

  // When
  await updaterTo(archive, 'container').install();

  // Then
  assert.deepEqual(installedFrom(archive), { container: '1.7.0' });
});

test('installs the latest version with its installer for an SSH host, on an SSH host', NEEDS_HOST, async () => {
  // Given
  const archive = archiveOf('1.7.0');

  // When
  await updaterTo(archive, 'ssh-host').install();

  // Then
  assert.deepEqual(installedFrom(archive), { 'ssh-host': '1.7.0' });
});

test('says which version it installed', NEEDS_HOST, async () => {
  // Given
  const updater = updaterTo(archiveOf('1.7.0'));

  // When
  const version = await updater.install();

  // Then
  assert.equal(version, '1.7.0');
});

test('says why the latest version didn’t download', NEEDS_HOST, async () => {
  // Given
  const updater = updaterTo('file:///no/such/host-server.tar.gz');

  // When
  const installing = updater.install();

  // Then
  await assert.rejects(installing, { message: /^Couldn't download the latest version of the host server: curl: \(37\) / });
});

test('says that what it downloaded is corrupted when it’s a proxy’s page', NEEDS_HOST, async () => {
  // Given
  const updater = updaterTo(proxyPage());

  // When
  const installing = updater.install();

  // Then
  await assert.rejects(installing, { message: CORRUPTED });
});

test('says that what it downloaded is corrupted when a byte of it has changed', NEEDS_HOST, async () => {
  // Given
  const updater = updaterTo(corruptedArchive());

  // When
  const installing = updater.install();

  // Then
  await assert.rejects(installing, { message: CORRUPTED });
});

test('doesn’t install the version that’s running, as when the website doesn’t have a newer one yet', NEEDS_HOST, async () => {
  // Given
  const archive = archiveOf('1.6.7');

  // When
  await updaterTo(archive).install().catch(() => {});

  // Then
  assert.deepEqual(installedFrom(archive), {});
});

test('says that the version that’s running is still the latest', NEEDS_HOST, async () => {
  // Given
  const updater = updaterTo(archiveOf('1.6.7'));

  // When
  const installing = updater.install();

  // Then
  await assert.rejects(installing, { message: 'The latest version to download is still 1.6.7, which is running already. Try again in a few minutes.' });
});

test('doesn’t install a version that doesn’t start here', NEEDS_HOST, async () => {
  // Given
  const archive = archiveOf('1.7.0', { main: 'process.exit(1);' });

  // When
  await updaterTo(archive).install().catch(() => {});

  // Then
  assert.deepEqual(installedFrom(archive), {});
});

test('says that a version doesn’t start here', NEEDS_HOST, async () => {
  // Given
  const updater = updaterTo(archiveOf('1.7.0', { main: 'process.exit(1);' }));

  // When
  const installing = updater.install();

  // Then
  await assert.rejects(installing, { message: "Version 1.7.0 of the host server doesn't start here." });
});

test('doesn’t install a version that the app can’t talk to', NEEDS_HOST, async () => {
  // Given
  const archive = archiveOf('2.0.0', { main: REJECTS });

  // When
  await updaterTo(archive).install().catch(() => {});

  // Then
  assert.deepEqual(installedFrom(archive), {});
});

test('says what a version that the app can’t talk to says of it', NEEDS_HOST, async () => {
  // Given
  const updater = updaterTo(archiveOf('2.0.0', { main: REJECTS }));

  // When
  const installing = updater.install();

  // Then
  await assert.rejects(installing, { message: 'Update the app.' });
});

test('tries out a version with a data folder of its own, and leaves alone the one in use', NEEDS_HOST, async (t) => {
  // Given
  const updater = updaterTo(archiveOf('1.7.0', { main: WRITES }));
  const data = ownFolder(t, 'HOST_SERVER_DATA');

  // When
  await updater.install();

  // Then
  assert.deepEqual(fs.readdirSync(data), []);
});

test('says why the latest version couldn’t be installed, by the last line its installer wrote to stderr', NEEDS_HOST, async () => {
  // Given
  const updater = updaterTo(archiveOf('1.7.0', { fails: 'echo "Downloading…" >&2; echo "Floqix: This version needs a newer container." >&2; exit 1' }));

  // When
  const installing = updater.install();

  // Then
  await assert.rejects(installing, { message: "Couldn't install version 1.7.0 of the host server: Floqix: This version needs a newer container." });
});

test('says that the disk is full when the latest version doesn’t fit on it', NEEDS_HOST, async () => {
  // Given
  const updater = updaterTo(archiveOf('1.7.0', { fails: "echo \"cp: error writing 'server.next/build': No space left on device\" >&2; exit 1" }));

  // When
  const installing = updater.install();

  // Then
  await assert.rejects(installing, { message: "Couldn't install version 1.7.0 of the host server: the host's disk is full. Make some room on it, then try again." });
});

test('deletes what it downloaded once it’s installed', NEEDS_HOST, async (t) => {
  // Given
  const updater = updaterTo(archiveOf('1.7.0'));
  const temporary = ownFolder(t, 'TMPDIR');

  // When
  await updater.install();

  // Then
  assert.deepEqual(fs.readdirSync(temporary), []);
});

test('deletes what it downloaded when it couldn’t be installed', NEEDS_HOST, async (t) => {
  // Given
  const updater = updaterTo(archiveOf('1.7.0', { fails: 'exit 1' }));
  const temporary = ownFolder(t, 'TMPDIR');

  // When
  await updater.install().catch(() => {});

  // Then
  assert.deepEqual(fs.readdirSync(temporary), []);
});

test('ends the program when it’s told to restart the server, for Docker or systemd to start it again', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const end = t.mock.fn();
  const updater = updaterTo('file:///no/such/host-server.tar.gz', 'container', end);

  // When
  updater.restart();
  t.mock.timers.runAll();

  // Then
  assert.equal(end.mock.callCount(), 1);
});

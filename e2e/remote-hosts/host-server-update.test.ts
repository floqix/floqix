// Updating the host server to a newer version from the app's Hosts page, for each kind of host:
// the host server downloads it, installs it in place of itself, and restarts. When the version
// doesn't come, or can't be installed, the app says why, and Claude works on there meanwhile;
// when the app loses its connection, the update goes on; and when the host server can't come
// back, as another program has its port by then, the app's command says so. The container on
// the local machine the app recreates itself, from the newer version's image.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { HostServerVersions } from './lib/hostServerVersions.ts';
import { HostSetupDialog } from './lib/host-dialog/hostSetupDialog.ts';
import { CorruptedDownload } from './lib/mock-internet/faults/corruptedDownload.ts';
import { CutOffDownload } from './lib/mock-internet/faults/cutOffDownload.ts';
import type { Fault } from './lib/mock-internet/faults/fault.ts';
import { OtherDownload } from './lib/mock-internet/faults/otherDownload.ts';
import { ServerError } from './lib/mock-internet/faults/serverError.ts';
import { StalledDownload } from './lib/mock-internet/faults/stalledDownload.ts';
import { UnexpectedPage } from './lib/mock-internet/faults/unexpectedPage.ts';
import { UnknownHostname } from './lib/mock-internet/faults/unknownHostname.ts';
import { HeldReply } from './lib/mock-internet/sites/mock-claude-server/model-replies/heldReply.ts';
import { ModelReplies } from './lib/mock-internet/sites/mock-claude-server/model-replies/modelReplies.ts';
import { PreparedFiles } from './lib/preparedFiles.ts';
import { ContainerTestHost } from './lib/test-hosts/containerTestHost.ts';
import { SshTestHost } from './lib/test-hosts/sshTestHost.ts';
import { TestBed } from './lib/testBed.ts';
import { UpdateDialog } from './lib/host-dialog/updateDialog.ts';

const TIMEOUT = 480_000;
const { INSTALLED, NEWER } = HostServerVersions;

const NOT_INSTALLED = `Couldn't install version ${NEWER}.`;
const NOT_DOWNLOADED = `${NOT_INSTALLED} Couldn't download the latest version of the host server:`;
const CORRUPTED = `${NOT_DOWNLOADED} the downloaded file is corrupted. Check the host's internet connection, then try again.`;
const DISK_FULL = "the host's disk is full. Make some room on it, then try again.";

// Each kind of host, with what the app calls what runs claude there, and what it says when the
// disk that the host server is on is full. In a container, the download goes on it too.
const HOSTS = [
  { a: 'an SSH host', kind: SshTestHost, server: "Floqix's host server", full: `${NOT_INSTALLED} Couldn't install version ${NEWER} of the host server: ${DISK_FULL}` },
  { a: 'a container', kind: ContainerTestHost, server: "the app's container", full: `${NOT_DOWNLOADED} ${DISK_FULL}` },
];

// What goes wrong with floqix.com, which has the newer version, about 100 KB, and what the app
// then says, or how that starts, as each version of curl says in its own words that a download
// was cut off.
const FAILURES: { fault: Fault; said: string }[] = [
  { fault: new UnknownHostname(), said: `${NOT_DOWNLOADED} curl: (6) Could not resolve host: floqix.com` },
  { fault: new ServerError(503), said: `${NOT_DOWNLOADED} curl: (22) The requested URL returned error: 503` },
  { fault: new UnexpectedPage(), said: CORRUPTED },
  { fault: new CutOffDownload(40_000), said: `${NOT_DOWNLOADED} curl: (` },
  { fault: new CorruptedDownload(40_000), said: CORRUPTED },
  { fault: new OtherDownload(PreparedFiles.hostServer(INSTALLED)), said: `${NOT_INSTALLED} The latest version to download is still ${INSTALLED}, which is running already. Try again in a few minutes.` },
  { fault: new OtherDownload(PreparedFiles.BROKEN_HOST_SERVER), said: `${NOT_INSTALLED} Version ${NEWER} of the host server doesn't start here.` },
];

// said, with only its start, as long as start, when it starts with that.
function startOf(said: string, start: string) {
  return said.startsWith(start) ? start : said;
}

describe('an update', { concurrency: 4 }, () => {
  for (const { a, kind, server, full } of HOSTS) {
    test(`of ${a} needs nothing but Update, and a session there goes on with your next message`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, app: before } = await bed.openSession(kind);
      const app = await bed.publishNewer(before);
      const { chat } = await bed.putToWork(app);

      // When
      const dialog = await UpdateDialog.open(app, host.address, NEWER);
      await dialog.update();
      const updated = await dialog.says(/is up to date/);
      await dialog.close();
      await chat.open();
      const problem = await chat.problem();
      await chat.send('Are you there?');
      await chat.replied(ModelReplies.to('Are you there?'));

      // Then
      const expected = { updated: `${host.address} is up to date , Version ${NEWER}`, problem: `Claude ran into a problem claude exited as ${server} on ${host.address} stopped.` };
      assert.deepEqual({ updated, problem }, expected);
    });

    test(`of ${a} that floqix.com doesn't have right yet leaves Claude at work, and works once it does`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, app: before } = await bed.openSession(kind);
      const app = await bed.publishNewer(before);
      const { chat, reply } = await bed.putToWork(app);
      const dialog = await UpdateDialog.open(app, host.address, NEWER);

      // When
      const saidOfEach: string[] = [];
      for (const { fault, said } of FAILURES) {
        bed.internet.breakDown('floqix.com', fault);
        await (saidOfEach.length === 0 ? dialog.update() : dialog.tryAgain());
        saidOfEach.push(startOf(await dialog.says(/^Couldn't install/), said));
      }
      bed.internet.repair('floqix.com');
      reply.finish('Here it is.');
      await host.server.untilSaved('Here it is.');
      await dialog.tryAgain();
      await dialog.says(/is up to date/);
      await dialog.close();
      await chat.open();
      await chat.replied(`${HeldReply.START}Here it is.`);

      // Then
      assert.deepEqual(saidOfEach, FAILURES.map(({ said }) => said));
    });

    test(`of ${a} whose disk is full works once there's room`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, app: before, dialog: setup } = await bed.addHost(kind);
      const disk = await host.serverDisk('3g');
      await setup.enterAddress(host.address);
      await host.run(await setup.copyCommand());
      await setup.done(HostSetupDialog.INSTALL);
      const app = await bed.publishNewer(before);
      await disk.fill();

      // When
      const dialog = await UpdateDialog.open(app, host.address, NEWER);
      await dialog.update();
      const said = await dialog.says(/^Couldn't install/);
      await disk.grow('3g');
      await dialog.tryAgain();
      await dialog.says(/is up to date/);

      // Then
      assert.equal(said, full);
    });

    test(`of ${a} goes on there when the app loses its connection`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, app: before } = await bed.connectHost(kind);
      const app = await bed.publishNewer(before);
      const download = new StalledDownload(40_000);
      bed.internet.breakDown('floqix.com', download);

      // When
      const dialog = await UpdateDialog.open(app, host.address, NEWER);
      await dialog.update();
      await download.untilStalled();
      await host.firewall.drop(2222);
      await host.server.disconnect();
      const said = await dialog.says(/^Couldn't install/);
      download.goOn();
      await host.server.untilInstalled(NEWER);
      await host.firewall.allow(2222);
      await dialog.says(/is up to date/);

      // Then
      assert.equal(said, `${NOT_INSTALLED} The connection to ${host.address} dropped before it had updated.`);
    });

    test(`of ${a} whose port another program takes as it restarts is done once the command has run there`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, app: before } = await bed.connectHost(kind);
      const app = await bed.publishNewer(before);
      await host.listenOnceFree(2222);

      // When
      const dialog = await UpdateDialog.open(app, host.address, NEWER);
      await dialog.update();
      const said = await dialog.says(/^Still no answer/);
      const command = await dialog.copyCommand();
      const refused = await host.run(command);
      await host.stopListening();
      const { exitCode } = await host.run(command);
      await dialog.says(/is up to date/);

      // Then
      const expected = {
        said: `Still no answer from ${host.address}. The app keeps trying.`,
        refused: { exitCode: 1, said: 'Port 2222 is already in use on this host. Enter another port in the app, then run the command it shows.' },
        exitCode: 0,
      };
      assert.deepEqual({ said, refused, exitCode }, expected);
    });
  }

  test("of the local machine's container leaves Claude at work until its image comes, and a session there goes on with your next message", { timeout: TIMEOUT }, async (t) => {
    // Given
    const bed = await TestBed.make(t);
    const { docker, app: before } = await bed.openLocalSession();
    const app = await bed.publishNewer(before);
    const { chat, reply } = await bed.putToWork(app);
    bed.internet.breakDown('ghcr.io', new UnknownHostname());

    // When
    const dialog = await UpdateDialog.open(app, 'localhost', NEWER);
    await dialog.update();
    const noDownload = await dialog.says(/didn't download/);
    bed.internet.repair('ghcr.io');
    reply.finish('Here it is.');
    await docker.server.untilSaved('Here it is.');
    await dialog.tryAgain();
    const updated = await dialog.says(/is up to date/);
    await dialog.close();
    await chat.open();
    await chat.replied(`${HeldReply.START}Here it is.`);
    await chat.send('Are you there?');
    await chat.replied(ModelReplies.to('Are you there?'));

    // Then
    const expected = { noDownload: "The container's image didn't download. Check your internet connection, then try again.", updated: `localhost is up to date , Version ${NEWER}` };
    assert.deepEqual({ noDownload, updated }, expected);
  });
});

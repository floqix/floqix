// What the app's command downloads to a host, when it doesn't come: the site can't be found,
// is down, answers with a page of its own, or sends something cut off or corrupted, or the
// host's disk is full. The command says what went wrong each time, and whatever each attempt
// left behind, the host is set up once the downloads come.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { HostSetupDialog } from './lib/host-dialog/hostSetupDialog.ts';
import { CorruptedDownload } from './lib/mock-internet/faults/corruptedDownload.ts';
import { CutOffDownload } from './lib/mock-internet/faults/cutOffDownload.ts';
import type { Fault } from './lib/mock-internet/faults/fault.ts';
import { ServerError } from './lib/mock-internet/faults/serverError.ts';
import { UnexpectedPage } from './lib/mock-internet/faults/unexpectedPage.ts';
import { UnknownHostname } from './lib/mock-internet/faults/unknownHostname.ts';
import { ContainerTestHost } from './lib/test-hosts/containerTestHost.ts';
import { HostDisk } from './lib/test-hosts/hostDisk.ts';
import type { CommandRun } from './lib/test-hosts/interfaces/CommandRun.ts';
import { SshTestHost } from './lib/test-hosts/sshTestHost.ts';
import { TestBed } from './lib/testBed.ts';

const TIMEOUT = 420_000;

// What goes wrong, on which site, and how the command then ends: with its exit code, and its
// last line, or the end of it, after what differs from one run to the next.
type FailedDownload = { site: string; fault: Fault; exitCode: number; said: string };

const NO_ROOM_FOR_SERVER = { exitCode: 1, said: 'Floqix: The disk of this host is full. Make some room on it, then run the command again.' };
const NO_ROOM_FOR_NODE = { exitCode: 1, said: "Floqix: This host's disk is full. Make some room on it, then try again." };
const NO_SERVER = 'Floqix: Its server could not be downloaded from floqix.com. Check the internet connection of this host, then run the command again.';
const CORRUPTED_SERVER = 'Floqix: Its server, as downloaded from floqix.com, is corrupted. Check the internet connection of this host, then run the command again.';
const NO_NODE = "Floqix: Node.js didn't download from nodejs.org. Check this host's internet connection, then try again.";
const CLAUDE_CODE_DOES_NOT_FIT = "Couldn't install Claude Code there: the host's disk is full. Make some room on it, then try again.";

// The script that the command downloads is about 9 KB, the server about 90 KB, and Node.js
// about 60 MB.
const FOR_SSH_HOST: FailedDownload[] = [
  { site: 'floqix.com', fault: new UnknownHostname(), exitCode: 0, said: 'curl: (6) Could not resolve host: floqix.com' },
  { site: 'floqix.com', fault: new ServerError(503), exitCode: 0, said: 'curl: (22) The requested URL returned error: 503' },
  { site: 'floqix.com', fault: new UnexpectedPage(), exitCode: 2, said: 'Syntax error: newline unexpected' },
  { site: 'floqix.com', fault: new CutOffDownload(6000), exitCode: 2, said: 'Syntax error: end of file unexpected (expecting "}")' },
  { site: 'floqix.com', fault: new CutOffDownload(40_000), exitCode: 1, said: NO_SERVER },
  { site: 'floqix.com', fault: new CorruptedDownload(40_000), exitCode: 1, said: CORRUPTED_SERVER },
  { site: 'nodejs.org', fault: new UnknownHostname(), exitCode: 1, said: NO_NODE },
  { site: 'nodejs.org', fault: new CutOffDownload(5_000_000), exitCode: 1, said: NO_NODE },
  { site: 'nodejs.org', fault: new CorruptedDownload(), exitCode: 1, said: "Floqix: The checksum of the downloaded Node.js 24.24.0 doesn't match the one nodejs.org published." },
];

const FOR_CONTAINER: FailedDownload[] = [
  { site: 'ghcr.io', fault: new UnknownHostname(), exitCode: 125, said: 'no such host' },
  { site: 'ghcr.io', fault: new ServerError(503), exitCode: 125, said: '503 Service Unavailable' },
  { site: 'ghcr.io', fault: new UnexpectedPage(), exitCode: 125, said: 'not found' },
  { site: 'ghcr.io', fault: new CutOffDownload(5_000_000), exitCode: 125, said: 'unexpected EOF' },
  { site: 'ghcr.io', fault: new CorruptedDownload(), exitCode: 125, said: 'failed precondition' },
];

const HOSTS = [
  { a: 'an SSH host', kind: SshTestHost, failures: FOR_SSH_HOST },
  { a: 'a container', kind: ContainerTestHost, failures: FOR_CONTAINER },
];

// run, with only the end of its last line, as long as said, when it ends with that.
function endOf({ exitCode, said }: CommandRun, end: string): CommandRun {
  return { exitCode, said: said.endsWith(end) ? end : said };
}

describe('what the command downloads', { concurrency: true }, () => {
  for (const { a, kind, failures } of HOSTS) {
    test(`${a} is set up once it comes`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, dialog } = await bed.addHost(kind);
      await dialog.enterAddress(host.address);
      const command = await dialog.copyCommand();

      // When
      const runs = [];
      for (const { site, fault, said } of failures) {
        bed.internet.breakDown(site, fault);
        runs.push(endOf(await host.run(command), said));
        bed.internet.repair(site);
      }
      const { exitCode } = await host.run(command);
      await dialog.done(HostSetupDialog.CONNECT);

      // Then
      assert.deepEqual({ runs, exitCode }, { runs: failures.map(({ exitCode, said }) => ({ exitCode, said })), exitCode: 0 });
    });
  }

  test('an SSH host whose disk is full is set up once it has room, step by step', { timeout: TIMEOUT }, async (t) => {
    // Given
    const bed = await TestBed.make(t);
    const { host, dialog } = await bed.addHost(SshTestHost);
    const disk = await host.serverDisk('60k');

    // When
    await dialog.enterAddress(host.address);
    const command = await dialog.copyCommand();
    const forServer = await host.run(command);
    await disk.grow('500k');
    const forServerExtracted = await host.run(command);
    await disk.grow('40m');
    const forNode = await host.run(command);
    await disk.grow('100m');
    const forNodeExtracted = await host.run(command);
    await disk.grow('250m');
    await host.run(command);
    const forClaude = await dialog.says(HostSetupDialog.INSTALL, /Couldn't/);
    await disk.grow('2g');
    await dialog.tryAgain();
    await dialog.done(HostSetupDialog.INSTALL);

    // Then
    const expected = {
      forServer: NO_ROOM_FOR_SERVER,
      forServerExtracted: NO_ROOM_FOR_SERVER,
      forNode: NO_ROOM_FOR_NODE,
      forNodeExtracted: NO_ROOM_FOR_NODE,
      forClaude: CLAUDE_CODE_DOES_NOT_FIT,
    };
    assert.deepEqual({ forServer, forServerExtracted, forNode, forNodeExtracted, forClaude }, expected);
  });

  test('a container whose host has a full disk is set up once it has room, step by step', { timeout: TIMEOUT }, async (t) => {
    // Given
    const bed = await TestBed.make(t);
    const { host, dialog } = await bed.addHost(ContainerTestHost);
    await host.root('systemctl stop docker.socket docker containerd');
    const images = await HostDisk.mount(host, '/var/lib/containerd', '200m');
    const volumes = await HostDisk.mount(host, '/var/lib/docker', '150m');
    await host.root('systemctl start containerd docker');

    // When
    await dialog.enterAddress(host.address);
    const command = await dialog.copyCommand();
    const forImage = endOf(await host.run(command), 'no space left on device');
    await images.grow('3g');
    await host.run(command);
    const forClaude = await dialog.says(HostSetupDialog.INSTALL, /Couldn't/);
    await volumes.grow('2g');
    await dialog.tryAgain();
    await dialog.done(HostSetupDialog.INSTALL);

    // Then
    assert.deepEqual({ forImage, forClaude }, { forImage: { exitCode: 125, said: 'no space left on device' }, forClaude: CLAUDE_CODE_DOES_NOT_FIT });
  });
});

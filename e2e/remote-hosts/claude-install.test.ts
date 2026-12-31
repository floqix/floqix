// Installing Claude Code on a host, for each kind of host, when it doesn't go through:
// Anthropic's site can't be found, is down, answers with a page of its own, or sends
// something cut off or corrupted; the host runs out of memory; or the app loses its
// connection to the host as the installer runs. The app says what went wrong, and Try again
// installs it once that's gone. The installer is Anthropic's own, so the words are too.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { HostSetupDialog } from './lib/host-dialog/hostSetupDialog.ts';
import { CorruptedDownload } from './lib/mock-internet/faults/corruptedDownload.ts';
import { CutOffDownload } from './lib/mock-internet/faults/cutOffDownload.ts';
import type { Fault } from './lib/mock-internet/faults/fault.ts';
import { ServerError } from './lib/mock-internet/faults/serverError.ts';
import { StalledDownload } from './lib/mock-internet/faults/stalledDownload.ts';
import { UnexpectedPage } from './lib/mock-internet/faults/unexpectedPage.ts';
import { UnknownHostname } from './lib/mock-internet/faults/unknownHostname.ts';
import { ContainerTestHost } from './lib/test-hosts/containerTestHost.ts';
import { SshTestHost } from './lib/test-hosts/sshTestHost.ts';
import { TestBed } from './lib/testBed.ts';

const TIMEOUT = 420_000;

const HOSTS = [
  { a: 'an SSH host', kind: SshTestHost },
  { a: 'a container', kind: ContainerTestHost },
];

// The site that Claude Code comes from, but for its installer's address, which is claude.ai's
// and leads there.
const DOWNLOADS = 'downloads.claude.ai';
const INSTALLER = `https://${DOWNLOADS}/claude-code-releases/bootstrap.sh`;

// What goes wrong, on which site, and what the installer then says of it, which the app shows.
// The installer is about 10 KB, and Claude Code about 300 MB. Of a download that's cut off, a
// newer curl, as in the container, says something else than an older one, by another number.
type FailedInstall = { site: string; fault: Fault; says: RegExp };

const FAILURES: FailedInstall[] = [
  { site: 'claude.ai', fault: new UnknownHostname(), says: /there: curl: \(6\) Could not resolve host: claude\.ai\.$/ },
  { site: 'claude.ai', fault: new ServerError(503), says: /there: curl: \(22\) The requested URL returned error: 503\.$/ },
  { site: 'claude.ai', fault: new UnexpectedPage(), says: /there: bash: .*syntax error/ },
  { site: DOWNLOADS, fault: new UnknownHostname(), says: /there: curl: \(6\) Could not resolve host: downloads\.claude\.ai\.$/ },
  { site: DOWNLOADS, fault: new CutOffDownload(5000), says: /there: curl: \((18|56)\) .*\.$/ },
  { site: DOWNLOADS, fault: new CutOffDownload(5_000_000), says: /there: curl: \((18|56)\) .*\. Download failed\.$/ },
  { site: DOWNLOADS, fault: new CorruptedDownload(1_000_000), says: /there: Checksum verification failed\.$/ },
];

describe('installing Claude Code', { concurrency: true }, () => {
  for (const { a, kind } of HOSTS) {
    test(`on ${a}, it's installed once its downloads come`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, dialog } = await bed.addHost(kind);
      const [first, ...others] = FAILURES;
      bed.internet.breakDown(first.site, first.fault);
      await dialog.enterAddress(host.address);
      await host.run(await dialog.copyCommand());

      // When
      const said = [await dialog.says(HostSetupDialog.INSTALL, /Couldn't/)];
      bed.internet.repair(first.site);
      for (const { site, fault, says } of others) {
        bed.internet.breakDown(site, fault);
        await dialog.tryAgain();
        said.push(await dialog.says(HostSetupDialog.INSTALL, says));
        bed.internet.repair(site);
      }
      await dialog.tryAgain();
      await dialog.done(HostSetupDialog.INSTALL);

      // Then
      const unexpected = said.filter((words, index) => !FAILURES[index].says.test(words));
      assert.deepEqual(unexpected, []);
    });

    test(`on ${a}, it goes on while the app has no connection there`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const download = new StalledDownload(5_000_000);
      bed.internet.breakDown(DOWNLOADS, download);
      const { host, dialog } = await bed.addHost(kind);
      await dialog.enterAddress(host.address);
      await host.run(await dialog.copyCommand());
      await download.untilStalled();

      // When
      await host.firewall.drop(2222);
      await host.server.disconnect();
      download.goOn();
      await host.server.run('until [ -e ~/.local/bin/claude ]; do sleep 0.5; done');
      await host.firewall.allow(2222);
      await dialog.done(HostSetupDialog.INSTALL);

      // Then
      assert.equal(bed.internet.timesAsked(INSTALLER), 1);
    });

    test(`on ${a} that runs out of memory, it's installed once there's more`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, dialog } = await bed.addHost(kind);
      await dialog.enterAddress(host.address);
      await host.run(await dialog.copyCommand());

      // When
      await host.runOutOfMemory('claude-[^ ]* install');
      const outOfMemory = await dialog.says(HostSetupDialog.INSTALL, /Couldn't/);
      await dialog.tryAgain();
      await dialog.done(HostSetupDialog.INSTALL);

      // Then
      const said = 'Installation was killed before it could finish (exit code 137). This usually means the system ran out of memory. Claude Code needs roughly 512MB of free memory to install. Free up memory, then run this script again.';
      assert.equal(outOfMemory, `Couldn't install Claude Code there: ${said}`);
    });
  }
});

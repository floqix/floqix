// Signing Claude in on a host, for each kind of host, when it doesn't go through at once:
// another program on the local machine has the port that Claude's page would come back on, so
// you paste a code, first a part of it, and then one that has expired; Claude's server is
// down; the app loses its connection to the host while you're on Claude's page; or the host
// server ends then. The app says what to do each time, or goes on by itself, and Claude is
// signed in once that's seen to.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { HostSetupDialog } from './lib/host-dialog/hostSetupDialog.ts';
import { ServerError } from './lib/mock-internet/faults/serverError.ts';
import { ClaudeAccount } from './lib/mock-internet/sites/mock-claude-server/claudeAccount.ts';
import { SignedInPageRequestHandler } from './lib/mock-internet/sites/mock-claude-server/request-handlers/signed-in-page/signedInPageRequestHandler.ts';
import { TakenPorts } from './lib/takenPorts.ts';
import { ContainerTestHost } from './lib/test-hosts/containerTestHost.ts';
import { SshTestHost } from './lib/test-hosts/sshTestHost.ts';
import { TestBed } from './lib/testBed.ts';

const TIMEOUT = 420_000;

// Each kind of host, with what the app calls what runs there, and the ports that are taken on
// the local machine in the test of that: the two run at once, so each has its own.
const HOSTS = [
  { a: 'an SSH host', kind: SshTestHost, server: "Floqix's host server", firstPort: 20_000 },
  { a: 'a container', kind: ContainerTestHost, server: "the app's container", firstPort: 21_000 },
];

// What the app says of a code, in claude's own words, and once Claude is signed in.
const IN_PART = "That doesn't look like the full code. Copy all of it, including the # in the middle. Paste the whole code again, or get a new one. Open the page again";
const EXPIRED = "That code wasn't accepted. It may be incomplete, expired, already used, or from an earlier sign-in attempt. Sign in again to get a new code.";
const SIGNED_IN = `Claude is signed in as ${ClaudeAccount.EMAIL}.`;

describe('signing Claude in', { concurrency: 4 }, () => {
  for (const { a, kind, server, firstPort } of HOSTS) {
    test(`on ${a}, it takes a code when the local machine's port for the page is taken`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, dialog } = await bed.connectHost(kind);
      const taken = await TakenPorts.take(t, firstPort, 100);
      await host.server.giveFreePorts(taken.first, taken.count);

      // When
      const code = await dialog.signInPanel.newCode(bed.browser);
      // As a double click on it selects, up to the #.
      await dialog.signInPanel.giveCode(code.slice(0, code.indexOf('#')));
      const inPart = await dialog.says(HostSetupDialog.SIGN_IN, /Paste the whole code again/);
      bed.internet.claude.account.expireCodes();
      await dialog.signInPanel.giveCode(code);
      const expired = await dialog.says(HostSetupDialog.SIGN_IN, /wasn't accepted/);
      await dialog.signInPanel.giveCode(await dialog.signInPanel.newCode(bed.browser));
      const signedIn = await dialog.says(HostSetupDialog.SIGN_IN, /signed in as/);

      // Then
      assert.deepEqual({ inPart, expired, signedIn }, { inPart: IN_PART, expired: EXPIRED, signedIn: SIGNED_IN });
    });

    test(`on ${a}, it works again once Claude's server is back`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { dialog } = await bed.connectHost(kind);
      await dialog.signInPanel.openPage(bed.browser);
      bed.internet.breakDown('platform.claude.com', new ServerError(503));

      // When
      await bed.browser.authorize();
      const down = await dialog.says(HostSetupDialog.SIGN_IN, /503/);
      bed.internet.repair('platform.claude.com');
      await dialog.signIn(bed.browser);
      const signedIn = await dialog.says(HostSetupDialog.SIGN_IN, /signed in as/);

      // Then
      assert.deepEqual({ down, signedIn }, { down: 'Request failed with status code 503', signedIn: SIGNED_IN });
    });

    test(`on ${a}, it goes on once the app has its connection there back`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, dialog } = await bed.connectHost(kind);
      await dialog.signInPanel.openPage(bed.browser);
      await host.firewall.drop(2222);
      await host.server.disconnect();

      // When
      await bed.browser.authorize();
      const browserSays = await bed.browser.text();
      await host.firewall.allow(2222);
      await bed.browser.reloadUntil(new RegExp(SignedInPageRequestHandler.TEXT));
      const signedIn = await dialog.says(HostSetupDialog.SIGN_IN, /signed in as/);

      // Then
      const unreached = "Floqix couldn't reach Claude there to finish signing it in. Once it's connected again, reload this page.";
      assert.deepEqual({ browserSays, signedIn }, { browserSays: unreached, signedIn: SIGNED_IN });
    });

    test(`on ${a}, it can start over after the host server has ended`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, dialog } = await bed.connectHost(kind);
      await dialog.signInPanel.openPage(bed.browser);

      // When
      await host.server.kill();
      const ended = await dialog.says(HostSetupDialog.SIGN_IN, /stopped/);
      await dialog.signIn(bed.browser);
      const signedIn = await dialog.says(HostSetupDialog.SIGN_IN, /signed in as/);

      // Then
      assert.deepEqual({ ended, signedIn }, { ended: `claude exited as ${server} on ${host.address} stopped.`, signedIn: SIGNED_IN });
    });
  }
});

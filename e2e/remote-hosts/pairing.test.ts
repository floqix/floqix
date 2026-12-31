// Pairing with a host, for each kind of host, when what's at its address and port isn't what
// the app waits for: its pairing code has expired, or is from a dialog that has closed since;
// it's the other kind of host; it's from a newer version of Floqix; or the host has been
// installed anew since the app added it. The app says which it is, and connects once that's
// seen to.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { HostSetupDialog } from './lib/host-dialog/hostSetupDialog.ts';
import { ContainerTestHost } from './lib/test-hosts/containerTestHost.ts';
import { SshTestHost } from './lib/test-hosts/sshTestHost.ts';
import { TestBed } from './lib/testBed.ts';

const TIMEOUT = 420_000;

const HOSTS = [
  { a: 'an SSH host', kind: SshTestHost, what: 'host server' },
  { a: 'a container', kind: ContainerTestHost, what: 'container' },
];

// What's on the port already, what's added there, and what the app says of the two.
const OTHER_KIND = [
  { there: 'container', added: 'SSH host', says: 'is a container, not an SSH host. Enter another port, and run the command again, or add this as a container instead.' },
  { there: 'SSH host', added: 'container', says: 'is an SSH host, not a container. Enter another port, and run the command again, or add this as an SSH host instead.' },
] as const;

describe('pairing with a host', { concurrency: 4 }, () => {
  for (const { a, kind, what } of HOSTS) {
    test(`${a} whose pairing code has expired is connected to once the command has run again`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, dialog } = await bed.addHost(kind);
      await dialog.enterAddress(host.address);
      const command = await dialog.copyCommand();
      await host.firewall.drop(2222);
      await host.run(command);
      await host.server.expireCode();

      // When
      await host.firewall.allow(2222);
      const expired = await dialog.says(HostSetupDialog.CONNECT, /expired/);
      await host.run(command);
      await dialog.done(HostSetupDialog.CONNECT);

      // Then
      assert.equal(expired, 'The one-time pairing code has expired. The command ran more than 15 minutes ago. Run it again.');
    });

    test(`${a} that ran a command from before the dialog was opened again is connected to once it has run the new one`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, app, dialog: before } = await bed.addHost(kind);
      await before.enterAddress(host.address);
      const old = await before.copyCommand();
      await before.close();
      const dialog = await HostSetupDialog.add(app, host.kind);

      // When
      await host.run(old);
      await dialog.enterAddress(host.address);
      const refused = await dialog.says(HostSetupDialog.CONNECT, /hasn't authorized/);
      await host.run(await dialog.copyCommand());
      await dialog.done(HostSetupDialog.CONNECT);

      // Then
      const checks = 'The command does that. If something else on the host is using port 2222, enter another port.';
      assert.equal(refused, `${host.address} hasn't authorized the app's key on port 2222 yet. ${checks}`);
    });

    test(`${a} from a newer version of Floqix says to update the app`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, app, dialog: before } = await bed.connectHost(kind);
      await before.close();
      await host.server.upgrade();

      // When
      const dialog = await HostSetupDialog.reconnect(app, host.address);
      const newer = await dialog.says(HostSetupDialog.CONNECT, /newer/);

      // Then
      assert.equal(newer, `The ${what} on ${host.address} is from a newer version of Floqix. Update Floqix, then try again.`);
    });

    test(`${a} installed anew at the same address is connected again with the command`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, app, dialog: before } = await bed.connectHost(kind);
      await before.close();
      await host.reinstall();

      // When
      const dialog = await HostSetupDialog.reconnect(app, host.address);
      const { exitCode } = await host.run(await dialog.copyCommand());
      await dialog.done(HostSetupDialog.INSTALL);

      // Then
      assert.equal(exitCode, 0);
    });
  }

  for (const { there, added, says } of OTHER_KIND) {
    test(`a host with the app's ${there} on the port is added as a ${added} on another`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const [host, app] = await Promise.all([bed.startHost(ContainerTestHost), bed.startApp()]);
      const first = await HostSetupDialog.add(app, there);
      await first.enterAddress(host.address);
      await host.run(await first.copyCommand());
      await first.done(HostSetupDialog.INSTALL);
      await first.close();
      const dialog = await HostSetupDialog.add(app, added);

      // When
      await dialog.enterAddress(host.address);
      const wrongKind = await dialog.says(HostSetupDialog.CONNECT, /, not an? /);
      await dialog.enterPort(2300);
      const { exitCode } = await host.run(await dialog.copyCommand());
      await dialog.done(HostSetupDialog.CONNECT);

      // Then
      assert.deepEqual({ wrongKind, exitCode }, { wrongKind: `${host.address} on port 2222 ${says}`, exitCode: 0 });
    });
  }
});

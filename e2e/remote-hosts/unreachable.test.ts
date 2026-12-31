// A host that the app can't reach yet, for each kind of host: its hostname doesn't resolve,
// it's off, a firewall drops what comes in on the port, or the command hasn't run there. The
// app says which it is, and what to check once it has waited for two minutes, and goes on by
// itself once the host is there.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { HostSetupDialog } from './lib/host-dialog/hostSetupDialog.ts';
import { HostsFile } from './lib/hostsFile.ts';
import { ContainerTestHost } from './lib/test-hosts/containerTestHost.ts';
import { SshTestHost } from './lib/test-hosts/sshTestHost.ts';
import { TestBed } from './lib/testBed.ts';

const TIMEOUT = 420_000;

// Each kind of host, with what the app waits for there, and how much its command downloads.
const HOSTS = [
  { a: 'an SSH host', kind: SshTestHost, awaited: 'host server', size: '60 MB' },
  { a: 'a container', kind: ContainerTestHost, awaited: 'container', size: '130 MB' },
];

// Each mostly waits, so they run at once.
describe('a host out of reach', { concurrency: true }, () => {
  for (const { a, kind, awaited, size } of HOSTS) {
    test(`${a} whose hostname doesn't resolve is found once it does`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, dialog } = await bed.addHost(kind);
      const hostname = `${host.address.replaceAll('.', '-')}.invalid`;

      // When
      await dialog.enterAddress(hostname);
      const unresolved = await dialog.says(HostSetupDialog.CONNECT, /Couldn't resolve/);
      await HostsFile.add(hostname, host.address);
      const found = await dialog.says(HostSetupDialog.CONNECT, /Waiting for/);
      await host.run(await dialog.copyCommand());
      await dialog.done(HostSetupDialog.CONNECT);

      // Then
      const expected = { unresolved: `Couldn't resolve the hostname ${hostname}. Check the address.`, found: `Waiting for the ${awaited} on port 2222.` };
      assert.deepEqual({ unresolved, found }, expected);
    });

    test(`${a} that's off is found once it's on`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, dialog } = await bed.addHost(kind);
      await host.shutDown();

      // When
      await dialog.enterAddress(host.address);
      const command = await dialog.copyCommand();
      const noAnswer = await dialog.says(HostSetupDialog.CONNECT, /Still no answer/);
      await host.bootAgain();
      await host.run(command);
      await dialog.done(HostSetupDialog.CONNECT);

      // Then
      const checks = "If the command is still running there, give it time. If it has finished, allow inbound connections on port 2222 in the host's firewall, such as its security group on AWS, and check the address.";
      assert.equal(noAnswer, `Still no answer from ${host.address}. ${checks}`);
    });

    test(`${a} behind a firewall is connected to once that allows the port`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, dialog } = await bed.addHost(kind);
      await host.firewall.drop(2222);

      // When
      await dialog.enterAddress(host.address);
      const { exitCode } = await host.run(await dialog.copyCommand());
      const noAnswer = await dialog.says(HostSetupDialog.CONNECT, /Still no answer/);
      await host.firewall.allow(2222);
      await dialog.done(HostSetupDialog.CONNECT);

      // Then
      const checks = "If the command is still running there, give it time. If it has finished, allow inbound connections on port 2222 in the host's firewall, such as its security group on AWS, and check the address.";
      assert.deepEqual({ exitCode, noAnswer }, { exitCode: 0, noAnswer: `Still no answer from ${host.address}. ${checks}` });
    });

    test(`${a} where the command hasn't run is connected to once it has`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, dialog } = await bed.addHost(kind);

      // When
      await dialog.enterAddress(host.address);
      const command = await dialog.copyCommand();
      const waiting = await dialog.says(HostSetupDialog.CONNECT, /Nothing is listening/);
      await host.run(command);
      await dialog.done(HostSetupDialog.CONNECT);

      // Then
      const checks = `If the command is still running there, give it time: the first time, it downloads about ${size}. If it has finished, check that it ended without an error.`;
      assert.equal(waiting, `Nothing is listening on port 2222 yet. ${checks}`);
    });
  }
});

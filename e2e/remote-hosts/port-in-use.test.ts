// Another program that listens on the host's port, for each kind of host, before the app's
// command runs there, or since the host was rebooted: the app says what it can tell from
// outside, the command says that the port is in use, and the host is set up on another port.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { HostSetupDialog } from './lib/host-dialog/hostSetupDialog.ts';
import { ContainerTestHost } from './lib/test-hosts/containerTestHost.ts';
import { SshTestHost } from './lib/test-hosts/sshTestHost.ts';
import { TestBed } from './lib/testBed.ts';

const TIMEOUT = 420_000;

const HOSTS = [
  { a: 'an SSH host', kind: SshTestHost },
  { a: 'a container', kind: ContainerTestHost },
];

// What listens on the port: each answers the app's ssh in a way of its own.
const PROGRAMS = [
  { what: 'a web server', program: 'python3 -m http.server 2222' },
  { what: 'another SSH server', program: 'mkdir -p /run/sshd && /usr/sbin/sshd -D -p 2222' },
  { what: 'a program that never answers', program: "python3 -c 'import socket, time; listener = socket.create_server((\"\", 2222)); time.sleep(3600)'" },
];

// What the command then comes to.
const REFUSED = { exitCode: 1, said: 'Port 2222 is already in use on this host. Enter another port in the app, then run the command it shows.' };

describe('a port in use', { concurrency: 4 }, () => {
  for (const { a, kind } of HOSTS) {
    for (const { what, program } of PROGRAMS) {
      test(`with ${what} on its port, ${a} is set up on another`, { timeout: TIMEOUT }, async (t) => {
        // Given
        const bed = await TestBed.make(t);
        const { host, dialog } = await bed.addHost(kind);
        await host.listen(2222, program);

        // When
        await dialog.enterAddress(host.address);
        const appSays = await dialog.says(HostSetupDialog.CONNECT, /hasn't authorized/);
        const refused = await host.run(await dialog.copyCommand());
        await dialog.enterPort(2300);
        const setUp = await host.run(await dialog.copyCommand());
        await dialog.done(HostSetupDialog.CONNECT);

        // Then
        const expected = {
          appSays: `${host.address} hasn't authorized the app's key on port 2222 yet. The command does that. If something else on the host is using port 2222, enter another port.`,
          refused: REFUSED,
          exitCode: 0,
        };
        assert.deepEqual({ appSays, refused, exitCode: setUp.exitCode }, expected);
      });
    }

    test(`${a} whose port another program has since it was rebooted is connected again on another`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, app, dialog: before } = await bed.connectHost(kind);
      await before.close();
      await host.listenFromBoot(2222, 'python3 -m http.server 2222');
      await host.shutDown();
      await host.bootAgain();

      // When
      const dialog = await HostSetupDialog.reconnect(app, host.address);
      const refused = await host.run(await dialog.copyCommand());
      await dialog.enterPort(2300);
      const setUp = await host.run(await dialog.copyCommand());
      await dialog.done(HostSetupDialog.INSTALL);

      // Then
      assert.deepEqual({ refused, exitCode: setUp.exitCode }, { refused: REFUSED, exitCode: 0 });
    });
  }

  test("an SSH host whose port another program has since it was rebooted says so when Floqix's server there is updated, too", { timeout: TIMEOUT }, async (t) => {
    // Given
    const bed = await TestBed.make(t);
    const { host, app, dialog: before } = await bed.connectHost(SshTestHost);
    await before.close();
    // As that of an older version is.
    await host.user("sed -i -E 's/HOST_SERVER_BUILD=[^ ]+/HOST_SERVER_BUILD=older/' ~/.config/systemd/user/floqix.service");
    await host.listenFromBoot(2222, 'python3 -m http.server 2222');
    await host.shutDown();
    await host.bootAgain();

    // When
    const dialog = await HostSetupDialog.reconnect(app, host.address);
    const refused = await host.run(await dialog.copyCommand());

    // Then
    assert.deepEqual(refused, REFUSED);
  });
});

// The app's command on hosts that it can't set up as they are, or that ask for more: what it
// says there, and that it works once what it asks for is done.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HostSetupDialog } from './lib/host-dialog/hostSetupDialog.ts';
import { UnknownHostname } from './lib/mock-internet/faults/unknownHostname.ts';
import { ContainerTestHost } from './lib/test-hosts/containerTestHost.ts';
import { DockerlessTestHost } from './lib/test-hosts/dockerlessTestHost.ts';
import { SshTestHost } from './lib/test-hosts/sshTestHost.ts';
import { SystemdlessTestHost } from './lib/test-hosts/systemdlessTestHost.ts';
import { TestBed } from './lib/testBed.ts';

const TIMEOUT = 300_000;

const HOSTS = [
  { a: 'an SSH host', kind: SshTestHost },
  { a: 'a container', kind: ContainerTestHost },
];

for (const { a, kind } of HOSTS) {
  test(`${a} whose sudo asks for a password is set up`, { timeout: TIMEOUT }, async (t) => {
    // Given
    const bed = await TestBed.make(t);
    const { host, dialog } = await bed.addHost(kind);
    await host.root("echo dev:their-password | chpasswd && echo 'dev ALL=(ALL) ALL' >/etc/sudoers.d/dev");

    // When
    await dialog.enterAddress(host.address);
    const { exitCode } = await host.run(await dialog.copyCommand(), { password: 'their-password' });
    await dialog.done(HostSetupDialog.CONNECT);

    // Then
    assert.equal(exitCode, 0);
  });
}

test("an SSH host that doesn't run systemd is told to add a container", { timeout: TIMEOUT }, async (t) => {
  // Given
  const bed = await TestBed.make(t);
  const { host, dialog } = await bed.addHost(SystemdlessTestHost);

  // When
  await dialog.enterAddress(host.address);
  const refused = await host.run(await dialog.copyCommand());

  // Then
  assert.deepEqual(refused, { exitCode: 1, said: "Floqix: This host doesn't run systemd, which Floqix needs. In Floqix, add a container on it instead." });
});

test("an SSH host without OpenSSH's server is set up once it's installed", { timeout: TIMEOUT }, async (t) => {
  // Given
  const bed = await TestBed.make(t);
  const { host, dialog } = await bed.addHost(SshTestHost);
  await host.root('apt-get purge -y openssh-server');

  // When
  await dialog.enterAddress(host.address);
  const command = await dialog.copyCommand();
  const refused = await host.runAtConsole(command);
  await host.runAtConsole('sudo apt-get update && sudo apt install -y openssh-server');
  const setUp = await host.runAtConsole(command);
  await dialog.done(HostSetupDialog.CONNECT);

  // Then
  const said =
    'Floqix: This host doesn\'t have OpenSSH\'s server, which Floqix runs its own SSH server with. Install it, such as with "sudo apt install openssh-server" or "sudo dnf install openssh-server", then run the command again.';
  assert.deepEqual([refused, setUp], [{ exitCode: 1, said }, { exitCode: 0, said: 'Claude will run here as dev.' }]);
});

test('an SSH host that runs Claude as someone else already is set up for you as it says', { timeout: TIMEOUT }, async (t) => {
  // Given
  const bed = await TestBed.make(t);
  const { host, app, dialog: first } = await bed.connectHost(SshTestHost);
  await first.close();
  await host.root("useradd --create-home --shell /bin/bash ana && echo 'ana ALL=(ALL) NOPASSWD: ALL' >/etc/sudoers.d/ana && cp -r /home/dev/.ssh /home/ana && chown -R ana: /home/ana/.ssh");
  const dialog = await HostSetupDialog.add(app, host.kind);

  // When
  await dialog.enterAddress(host.address);
  await dialog.enterPort(2300);
  const command = await dialog.copyCommand();
  const refused = await host.run(command, { user: 'ana' });
  await host.run('sudo userdel --force floqix', { user: 'ana' });
  const setUp = await host.run(command, { user: 'ana' });
  await dialog.done(HostSetupDialog.CONNECT);

  // Then
  const said = 'Floqix: Floqix already runs Claude on this host as dev. To have it run as ana instead, run "sudo userdel --force floqix", then run the command again.';
  assert.deepEqual([refused, setUp], [{ exitCode: 1, said }, { exitCode: 0, said: 'Claude will run here as ana.' }]);
});

test('an SSH host with a user named floqix of its own is left as it is', { timeout: TIMEOUT }, async (t) => {
  // Given
  const bed = await TestBed.make(t);
  const { host, dialog } = await bed.addHost(SshTestHost);
  await host.root('useradd floqix');

  // When
  await dialog.enterAddress(host.address);
  const refused = await host.run(await dialog.copyCommand());

  // Then
  assert.deepEqual(refused, { exitCode: 1, said: "Floqix: This host already has a user named floqix that Floqix didn't create." });
});

test("an SSH host can't listen on a port that takes root, and is set up on another", { timeout: TIMEOUT }, async (t) => {
  // Given
  const bed = await TestBed.make(t);
  const { host, dialog } = await bed.addHost(SshTestHost);

  // When
  await dialog.enterAddress(host.address);
  await dialog.enterPort(443);
  const refused = await host.run(await dialog.copyCommand());
  await dialog.enterPort(2300);
  const setUp = await host.run(await dialog.copyCommand());
  await dialog.done(HostSetupDialog.CONNECT);

  // Then
  const said = "The Floqix server can't listen on port 443, as it doesn't run as root. Enter a port from 1024 up in the app, then run the command it shows.";
  assert.deepEqual([refused, setUp], [{ exitCode: 1, said }, { exitCode: 0, said: 'Claude will run here as dev.' }]);
});

test('a container listens on a port that takes root', { timeout: TIMEOUT }, async (t) => {
  // Given
  const bed = await TestBed.make(t);
  const { host, dialog } = await bed.addHost(ContainerTestHost);

  // When
  await dialog.enterAddress(host.address);
  await dialog.enterPort(443);
  const { exitCode } = await host.run(await dialog.copyCommand());
  await dialog.done(HostSetupDialog.CONNECT);

  // Then
  assert.equal(exitCode, 0);
});

test('a container is set up once Docker runs', { timeout: TIMEOUT }, async (t) => {
  // Given
  const bed = await TestBed.make(t);
  const { host, dialog } = await bed.addHost(ContainerTestHost);
  await host.root('systemctl stop docker.socket docker.service');

  // When
  await dialog.enterAddress(host.address);
  const command = await dialog.copyCommand();
  const refused = await host.run(command);
  await host.root('systemctl start docker.service');
  const setUp = await host.run(command);
  await dialog.done(HostSetupDialog.CONNECT);

  // Then
  const said = 'Cannot connect to the Docker daemon at unix:///var/run/docker.sock. Is the docker daemon running?';
  assert.deepEqual({ refused, exitCode: setUp.exitCode }, { refused: { exitCode: 1, said }, exitCode: 0 });
});

test("a container is set up where Docker isn't installed, once it can be", { timeout: TIMEOUT }, async (t) => {
  // Given
  const bed = await TestBed.make(t);
  const { host, dialog } = await bed.addHost(DockerlessTestHost);
  bed.internet.breakDown('get.docker.com', new UnknownHostname());

  // When
  await dialog.enterAddress(host.address);
  const command = await dialog.copyCommand();
  const refused = await host.run(command);
  bed.internet.repair('get.docker.com');
  const setUp = await host.run(command);
  await dialog.done(HostSetupDialog.CONNECT);

  // Then
  assert.deepEqual({ refused, exitCode: setUp.exitCode }, { refused: { exitCode: 1, said: 'sudo: docker: command not found' }, exitCode: 0 });
});

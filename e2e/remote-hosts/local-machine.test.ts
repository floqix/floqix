// What a host needs of the local machine: Docker, for the app's container there, which the
// app sets up without a command, and OpenSSH's client, for any other host. While one isn't
// there, or something is wrong with it, the app says so, and what to do about it, and goes on
// once that's done.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { HostSetupDialog } from './lib/hostSetupDialog.ts';
import { UnknownHostname } from './lib/mock-internet/faults/unknownHostname.ts';
import { ModelReplies } from './lib/mock-internet/sites/mock-claude-server/model-replies/modelReplies.ts';
import { ContainerTestHost } from './lib/test-hosts/containerTestHost.ts';
import { HostDisk } from './lib/test-hosts/hostDisk.ts';
import { LocalDockerTestHost } from './lib/test-hosts/localDockerTestHost.ts';
import { SshTestHost } from './lib/test-hosts/sshTestHost.ts';
import type { TestHost } from './lib/test-hosts/testHost.ts';
import { TestBed } from './lib/testBed.ts';

const TIMEOUT = 420_000;

const HOSTS = [
  { a: 'an SSH host', kind: SshTestHost },
  { a: 'a container', kind: ContainerTestHost },
];

describe('the local machine', { concurrency: true }, () => {
  test('a container is set up there once Docker is installed, runs, is yours to use, and can download it', { timeout: TIMEOUT }, async (t) => {
    // Given
    const bed = await TestBed.make(t);
    const docker = await bed.startHost(LocalDockerTestHost);
    await docker.stopDocker();
    const disk = await HostDisk.mount(docker, '/var/lib/containerd', '200m');
    bed.programs.uninstall('docker');
    bed.internet.breakDown('ghcr.io', new UnknownHostname());
    const dialog = await HostSetupDialog.add(await bed.startApp(), docker.kind);

    // When
    await dialog.enterAddress('localhost');
    const notInstalled = await dialog.says(HostSetupDialog.CONNECT, /isn't installed/);
    docker.installCommand(bed.programs);
    const notRunning = await dialog.says(HostSetupDialog.CONNECT, /isn't running/);
    await docker.startDocker();
    const notAllowed = await dialog.says(HostSetupDialog.CONNECT, /isn't allowed/);
    await docker.allowYou();
    const noDownload = await dialog.says(HostSetupDialog.CONNECT, /internet connection/);
    bed.internet.repair('ghcr.io');
    await dialog.tryAgain();
    const noRoom = await dialog.says(HostSetupDialog.CONNECT, /disk is full/);
    await disk.grow('3g');
    await dialog.tryAgain();
    await dialog.done(HostSetupDialog.INSTALL);

    // Then
    const expected = {
      notInstalled: "Docker isn't installed. Install Docker Desktop, or Docker Engine on Linux, and start it. If this doesn't go on by itself then, close Floqix and open it again.",
      notRunning: "Docker isn't running. Start it, such as by opening Docker Desktop, and this goes on by itself.",
      notAllowed: "Your user isn't allowed to use Docker. Add it to the docker group, as Docker's post-installation steps for Linux say, then log out and back in.",
      noDownload: "The container's image didn't download. Check your internet connection, then try again.",
      noRoom: "The container's image didn't download. Docker's disk is full. Make some room on it, then try again.",
    };
    assert.deepEqual({ notInstalled, notRunning, notAllowed, noDownload, noRoom }, expected);
  });

  test('a session in a container there goes on after Docker has stopped, and after the container has', { timeout: TIMEOUT }, async (t) => {
    // Given
    const bed = await TestBed.make(t);
    const docker = await bed.startHost(LocalDockerTestHost);
    await docker.allowYou();
    docker.installCommand(bed.programs);
    const app = await bed.startApp();
    const adding = await HostSetupDialog.add(app, docker.kind);
    await adding.enterAddress('localhost');
    await adding.done(HostSetupDialog.INSTALL);
    await adding.signIn(bed.browser);
    await bed.createProject(docker, adding);
    const { chat } = await bed.putToWork(app);

    // When
    await docker.stopDocker();
    const offline = await chat.offline();
    await docker.startDocker();
    await docker.allowYou();
    await chat.online();
    const problem = await chat.problem();
    await chat.send('Are you there?');
    await chat.replied(ModelReplies.to('Are you there?'));
    await docker.root('docker stop floqix');
    const dialog = await HostSetupDialog.reconnect(app, 'localhost');
    await dialog.done(HostSetupDialog.SIGN_IN);
    await dialog.close();
    await chat.open();
    await chat.send('And now?');
    await chat.replied(ModelReplies.to('And now?'));

    // Then
    const expected = { offline: 'localhost is offline· Showing the copy saved here', problem: "Claude ran into a problem claude exited as the app's container on localhost stopped." };
    assert.deepEqual({ offline, problem }, expected);
  });

  for (const { a, kind } of HOSTS) {
    test(`${a} is connected to once OpenSSH's client is installed there`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      bed.programs.uninstall('ssh');
      bed.programs.uninstall('ssh-keygen');
      const [host, app] = await Promise.all([bed.startHost<TestHost>(kind), bed.startApp()]);
      const without = await HostSetupDialog.add(app, host.kind);

      // When
      const noKey = await without.saysWithoutCommand(/isn't installed/);
      await without.close();
      bed.programs.reinstall('ssh-keygen');
      const dialog = await HostSetupDialog.add(app, host.kind);
      await host.run(await dialog.copyCommand());
      await dialog.enterAddress(host.address);
      const noClient = await dialog.says(HostSetupDialog.CONNECT, /isn't installed/);
      bed.programs.reinstall('ssh');
      await dialog.tryAgain();
      await dialog.done(HostSetupDialog.CONNECT);

      // Then
      const fix = 'Install the OpenSSH client, then try again.';
      assert.deepEqual({ noKey, noClient }, { noKey: `ssh-keygen isn't installed. ${fix}`, noClient: `ssh isn't installed. ${fix}` });
    });
  }
});

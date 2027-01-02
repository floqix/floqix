// Tests for the command Add a container gives you to run on a remote host
// (containerCommand.ts), which runs host-server setup from the container's image with the
// app's key and a pairing code. npm test runs them. app/host/scripts/container/check.ts runs
// setup itself, as the command does.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CommandSystems } from '../../command-system/commandSystems.ts';
import { HostLine } from '../../hostLine.ts';
import { ContainerCommand } from './containerCommand.ts';

// An app key, as AppKey gives it, and a pairing code, as PairingCode makes them.
const KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGpUuZ1uGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0cWz9X floqix-app';
const CODE = '3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5';

test("on macOS and Windows, one command pipes the code to setup, from the latest image, as root with Docker's socket", () => {
  // Given
  const port = HostLine.DEFAULT_PORT;

  // When
  const command = ContainerCommand.of(CommandSystems.DESKTOP, KEY, CODE, port);

  // Then
  assert.equal(command, `echo ${CODE} | docker run -i --rm --pull always -u root -v /var/run/docker.sock:/var/run/docker.sock ghcr.io/floqix/floqix setup "${KEY}"`);
});

test('on Linux, it installs Docker first when it is missing, and runs it with sudo', () => {
  // Given
  const port = HostLine.DEFAULT_PORT;

  // When
  const command = ContainerCommand.of(CommandSystems.LINUX, KEY, CODE, port);

  // Then
  const expected = `command -v docker >/dev/null || curl -fsSL https://get.docker.com | sudo sh; echo ${CODE} | sudo docker run -i --rm --pull always -u root -v /var/run/docker.sock:/var/run/docker.sock ghcr.io/floqix/floqix setup "${KEY}"`;
  assert.equal(command, expected);
});

test("it says the port only when it isn't 2222, which setup publishes the container on unless told another", () => {
  // Given
  const ports = [HostLine.DEFAULT_PORT, 2223];

  // When
  const said = ports.map((port) => /-e FLOQIX_PORT=\d+/.exec(ContainerCommand.of(CommandSystems.DESKTOP, KEY, CODE, port))?.[0]);

  // Then
  assert.deepEqual(said, [undefined, '-e FLOQIX_PORT=2223']);
});

test('it ends with the folder to mount, when there is one, between quotes that every shell takes', () => {
  // Given
  const mounts = [undefined, '/srv/My Code', 'C:\\Users\\me\\code', ''];

  // When
  const said = mounts.map((mount) => ContainerCommand.of(CommandSystems.DESKTOP, KEY, CODE, HostLine.DEFAULT_PORT, mount).split(`setup "${KEY}"`)[1]);

  // Then
  assert.deepEqual(said, ['', ' --mount "/srv/My Code"', ' --mount "C:\\Users\\me\\code"', ' --mount ""']);
});

test('it takes no folder whose path a shell would read as more than itself between those quotes', () => {
  // Given
  const paths = ['/srv/data', 'C:\\Users\\me\\100% "real"', '/srv/$data', '/srv/`data`', '/srv/data!'];

  // When
  const takes = paths.map(ContainerCommand.canMount);

  // Then
  assert.deepEqual(takes, [true, false, false, false, false]);
});

test('each has no line break, tab or other control character, which terminals stop to ask about', () => {
  // Given
  const systems = CommandSystems.ALL;

  // When
  const commands = systems.map((system) => ContainerCommand.of(system, KEY, CODE, 65535));

  // Then
  assert.doesNotMatch(commands.join(' '), /[\x00-\x1f\x7f]/);
});

test("neither changes the host's own system: no SSH server, keys or rules of its own", () => {
  // Given
  const systems = CommandSystems.ALL;

  // When
  const commands = systems.map((system) => ContainerCommand.of(system, KEY, CODE, HostLine.DEFAULT_PORT));

  // Then
  assert.doesNotMatch(commands.join(' '), /authorized_keys|sudoers|\.ssh|usermod|Add-WindowsCapability|Start-Service|icacls|ProgramData/);
});

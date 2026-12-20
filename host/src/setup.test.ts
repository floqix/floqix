// Tests for host-server setup (setup.ts): how it reads what Docker sends and what it's
// given, what it makes the container with, and the line it prints. scripts/check.ts runs
// it, with Docker, as the app's snippet does.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Container } from './interfaces/Container.ts';
import { Setup } from './setup.ts';
import { SetupProblem } from './setupProblem.ts';
import { Testing } from './testing.ts';

const ID = 'a'.repeat(64);
const HOST_KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGpUuZ1uGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0cWz9X';

// A frame of Docker's output for a container without a terminal: stream 1 or 2, then text.
function frame(stream: 1 | 2, text: string) {
  const data = Buffer.from(text);
  const header = Buffer.alloc(8);
  header[0] = stream;
  header.writeUInt32BE(data.length, 4);
  return Buffer.concat([header, data]);
}

// A container, as Docker says of it, with what's given in place of the rest.
function container(given: { image?: string; env?: string[]; binds?: string[]; mounts?: { Target: string }[]; port?: string; running?: boolean } = {}): Container {
  return {
    Id: ID,
    Image: given.image ?? 'sha256:new',
    Config: { Image: 'ghcr.io/floqix/floqix', Env: given.env ?? [] },
    State: { Running: given.running ?? true },
    HostConfig: {
      Binds: given.binds ?? null,
      Mounts: given.mounts ?? null,
      PortBindings: given.port === undefined ? {} : { '2222/tcp': [{ HostPort: given.port }] },
    },
    NetworkSettings: { Ports: {} },
  };
}

test("reads a container's output and errors apart, as Docker sends them", () => {
  // Given
  const raw = Buffer.concat([frame(1, 'ssh-ed25519 '), frame(2, 'a warning\n'), frame(1, 'AAAA\n')]);

  // When
  const streams = Setup.demux(raw);

  // Then
  assert.deepEqual(streams, { stdout: 'ssh-ed25519 AAAA\n', stderr: 'a warning\n' });
});

test('reads no output and no errors when Docker sends nothing', () => {
  // Given
  const raw = Buffer.alloc(0);

  // When
  const streams = Setup.demux(raw);

  // Then
  assert.deepEqual(streams, { stdout: '', stderr: '' });
});

test('finds its own container by the paths of the files Docker mounts in it', () => {
  // Given
  const mountinfo = `1 2 0:1 / / rw - overlay overlay rw\n3 1 8:1 /var/lib/docker/containers/${ID}/hostname /etc/hostname rw - ext4 /dev/sda1 rw\n`;

  // When
  const id = Setup.ownId(mountinfo, 'aaaaaaaaaaaa');

  // Then
  assert.equal(id, ID);
});

test('finds its own container by its hostname when no file Docker mounts names it', () => {
  // Given
  const mountinfo = '';

  // When
  const id = Setup.ownId(mountinfo, 'aaaaaaaaaaaa');

  // Then
  assert.equal(id, 'aaaaaaaaaaaa');
});

test('names the container floqix unless it’s told a name Docker would take, which goes in its volumes’ names', () => {
  // Given
  const texts = [undefined, '', 'floqix-check-a1b2c3-ssh'];

  // When
  const names = texts.map(Setup.containerNameOf);

  // Then
  assert.deepEqual(names, ['floqix', 'floqix', 'floqix-check-a1b2c3-ssh']);
});

test('turns down a name for the container that Docker wouldn’t take', () => {
  // Given
  const texts = ['/etc:/x', 'a:b', '-floqix', 'x', 'two words', '../up'];

  // When
  const refused = texts.filter((text) => Testing.failsWith(() => Setup.containerNameOf(text), SetupProblem));

  // Then
  assert.deepEqual(refused, texts);
});

test('publishes the server on 2222 unless it’s told another port, or 0 for any', () => {
  // Given
  const texts = [undefined, '', '2223', '0'];

  // When
  const ports = texts.map(Setup.portOf);

  // Then
  assert.deepEqual(ports, [2222, 2222, 2223, 0]);
});

test('turns down a port that isn’t one', () => {
  // Given
  const texts = ['abc', '-1', '70000', '22 22'];

  // When
  const refused = texts.filter((text) => Testing.failsWith(() => Setup.portOf(text), SetupProblem));

  // Then
  assert.deepEqual(refused, texts);
});

test('keeps the container there before when it’s from this image, with the server on the port asked for', () => {
  // Given
  // The container there before, and the image and the port asked for, where 0 is any.
  const cases = [
    { before: container({ port: '2222' }), image: 'sha256:new', port: 2222 },
    { before: container({ port: '49153' }), image: 'sha256:new', port: 0 },
  ];

  // When
  const kept = cases.map(({ before, image, port }) => Setup.reusable(before, image, port));

  // Then
  assert.deepEqual(kept, [true, true]);
});

test('makes the container again when it’s from another image, or has the server on another port or none', () => {
  // Given
  // The container there before, and the image and the port asked for.
  const cases = [
    { before: container({ port: '2222' }), image: 'sha256:newer', port: 2222 },
    { before: container({ port: '2222' }), image: 'sha256:new', port: 2223 },
    { before: container(), image: 'sha256:new', port: 2222 },
  ];

  // When
  const kept = cases.map(({ before, image, port }) => Setup.reusable(before, image, port));

  // Then
  assert.deepEqual(kept, [false, false, false]);
});

test('makes the container with its volumes, restarting unless stopped, with the server published', () => {
  // Given
  // No container before it, whose settings it would keep.

  // When
  const made = Setup.settings('floqix', 'ghcr.io/floqix/floqix', 2222);

  // Then
  const expected = {
    Image: 'ghcr.io/floqix/floqix',
    Env: [],
    ExposedPorts: { '2222/tcp': {} },
    HostConfig: {
      Binds: ['floqix-claude:/home/claude/.claude', 'floqix-workspace:/workspace', 'floqix-server:/var/lib/host-server'],
      Mounts: [],
      RestartPolicy: { Name: 'unless-stopped' },
      PortBindings: { '2222/tcp': [{ HostPort: '2222' }] },
      LogConfig: { Type: 'json-file', Config: { 'max-size': '10m', 'max-file': '3' } },
    },
  };
  assert.deepEqual(made, expected);
});

test('publishes the server on any free port when it’s told 0', () => {
  // Given
  // No container before it, whose settings it would keep.

  // When
  const made = Setup.settings('floqix', 'floqix', 0);

  // Then
  assert.deepEqual(made.HostConfig.PortBindings, { '2222/tcp': [{ HostPort: '' }] });
});

test('made again, it keeps the volumes and the settings the container before was given, and nothing of its image', () => {
  // Given
  const old = container({
    env: ['PATH=/usr/bin', 'LANG=C.UTF-8', 'CLAUDE_CODE_OAUTH_TOKEN=token', 'FLOQIX_KEY=old'],
    binds: ['my-claude:/home/claude/.claude', 'C:\\Users\\me\\code:/workspace:rw'],
    mounts: [{ Target: '/var/lib/host-server' }],
  });

  // When
  const made = Setup.settings('floqix', 'ghcr.io/floqix/floqix', 2222, { container: old, imageEnv: ['PATH=/usr/bin', 'LANG=C.UTF-8'] });

  // Then
  const expected = {
    Image: 'ghcr.io/floqix/floqix',
    Env: ['CLAUDE_CODE_OAUTH_TOKEN=token'],
    ExposedPorts: { '2222/tcp': {} },
    HostConfig: {
      Binds: ['my-claude:/home/claude/.claude', 'C:\\Users\\me\\code:/workspace:rw'],
      Mounts: [{ Target: '/var/lib/host-server' }],
      RestartPolicy: { Name: 'unless-stopped' },
      PortBindings: { '2222/tcp': [{ HostPort: '2222' }] },
      LogConfig: { Type: 'json-file', Config: { 'max-size': '10m', 'max-file': '3' } },
    },
  };
  assert.deepEqual(made, expected);
});

test('made again, it adds the volumes the container before didn’t have', () => {
  // Given
  const old = container({ binds: ['floqix-claude:/home/claude/.claude'] });

  // When
  const made = Setup.settings('floqix', 'floqix', 2222, { container: old, imageEnv: [] });

  // Then
  assert.deepEqual(made.HostConfig.Binds, ['floqix-claude:/home/claude/.claude', 'floqix-workspace:/workspace', 'floqix-server:/var/lib/host-server']);
});

test('takes the host’s name as an address when the app would', () => {
  // Given
  const names = ['DESKTOP-4F2K9QZ\r\n', 'my-mac.local'];

  // When
  const addresses = names.map(Setup.nameOf);

  // Then
  assert.deepEqual(addresses, ['DESKTOP-4F2K9QZ', 'my-mac.local']);
});

test('takes no address from a host’s name the app wouldn’t take', () => {
  // Given
  const names = [undefined, '', '$(hostname)', 'my_pc', '-x', 'localhost', 'two words'];

  // When
  const addresses = names.map(Setup.nameOf);

  // Then
  assert.deepEqual(addresses, names.map(() => null));
});

test('prints the line the app takes: the user, each address on the port, and the server’s key', () => {
  // Given
  const addresses = ['my-pc', '203.0.113.7'];

  // When
  const line = Setup.hostLine(addresses, 2222, HOST_KEY);

  // Then
  assert.equal(line, `claude@my-pc:2222,203.0.113.7:2222 ${HOST_KEY}`);
});

test('puts an IPv6 address in the line in brackets, before its port', () => {
  // Given
  const addresses = ['2001:db8::7'];

  // When
  const line = Setup.hostLine(addresses, 2223, HOST_KEY);

  // Then
  assert.equal(line, `claude@[2001:db8::7]:2223 ${HOST_KEY}`);
});

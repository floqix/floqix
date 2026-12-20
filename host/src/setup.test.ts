// Tests for host-server setup (setup.ts): how it reads what Docker sends and what it's
// given, what it makes the container with, and the line it prints. scripts/check.ts runs
// it, with Docker, as the app's snippet does.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Container } from './interfaces/Container.ts';
import { Setup } from './setup.ts';
import { SetupProblem } from './setupProblem.ts';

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
  const raw = Buffer.concat([frame(1, 'ssh-ed25519 '), frame(2, 'a warning\n'), frame(1, 'AAAA\n')]);
  assert.deepEqual(Setup.demux(raw), { stdout: 'ssh-ed25519 AAAA\n', stderr: 'a warning\n' });
  assert.deepEqual(Setup.demux(Buffer.alloc(0)), { stdout: '', stderr: '' });
});

test('finds its own container by the paths of the files Docker mounts in it, or else by its hostname', () => {
  const mountinfo = `1 2 0:1 / / rw - overlay overlay rw\n3 1 8:1 /var/lib/docker/containers/${ID}/hostname /etc/hostname rw - ext4 /dev/sda1 rw\n`;
  assert.equal(Setup.ownId(mountinfo, 'aaaaaaaaaaaa'), ID);
  assert.equal(Setup.ownId('', 'aaaaaaaaaaaa'), 'aaaaaaaaaaaa');
});

test('names the container floqix unless it’s told a name Docker would take, which goes in its volumes’ names', () => {
  assert.equal(Setup.containerNameOf(undefined), 'floqix');
  assert.equal(Setup.containerNameOf(''), 'floqix');
  assert.equal(Setup.containerNameOf('floqix-check-a1b2c3-ssh'), 'floqix-check-a1b2c3-ssh');
  for (const text of ['/etc:/x', 'a:b', '-floqix', 'x', 'two words', '../up']) assert.throws(() => Setup.containerNameOf(text), SetupProblem, text);
});

test('publishes the server on 2222 unless it’s told another port, or 0 for any', () => {
  assert.equal(Setup.portOf(undefined), 2222);
  assert.equal(Setup.portOf(''), 2222);
  assert.equal(Setup.portOf('2223'), 2223);
  assert.equal(Setup.portOf('0'), 0);
  for (const text of ['abc', '-1', '70000', '22 22']) assert.throws(() => Setup.portOf(text), SetupProblem, text);
});

test('keeps the container there before when it’s from this image, with the server on the port asked for', () => {
  assert.ok(Setup.reusable(container({ port: '2222' }), 'sha256:new', 2222));
  assert.ok(Setup.reusable(container({ port: '49153' }), 'sha256:new', 0));
  assert.ok(!Setup.reusable(container({ port: '2222' }), 'sha256:newer', 2222));
  assert.ok(!Setup.reusable(container({ port: '2222' }), 'sha256:new', 2223));
  assert.ok(!Setup.reusable(container(), 'sha256:new', 2222));
});

test('makes the container with its volumes, restarting unless stopped, with the server published', () => {
  assert.deepEqual(Setup.settings('floqix', 'ghcr.io/floqix/floqix', 2222), {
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
  });
  assert.deepEqual(Setup.settings('floqix', 'floqix', 0).HostConfig.PortBindings, { '2222/tcp': [{ HostPort: '' }] });
});

test('made again, it keeps the volumes and the settings the container before was given, and nothing of its image', () => {
  const old = container({
    env: ['PATH=/usr/bin', 'LANG=C.UTF-8', 'CLAUDE_CODE_OAUTH_TOKEN=token', 'FLOQIX_KEY=old'],
    binds: ['my-claude:/home/claude/.claude', 'C:\\Users\\me\\code:/workspace:rw'],
    mounts: [{ Target: '/var/lib/host-server' }],
  });
  const made = Setup.settings('floqix', 'ghcr.io/floqix/floqix', 2222, { container: old, imageEnv: ['PATH=/usr/bin', 'LANG=C.UTF-8'] });
  assert.deepEqual(made.Env, ['CLAUDE_CODE_OAUTH_TOKEN=token']);
  assert.deepEqual(made.HostConfig.Binds, ['my-claude:/home/claude/.claude', 'C:\\Users\\me\\code:/workspace:rw']);
  assert.deepEqual(made.HostConfig.Mounts, [{ Target: '/var/lib/host-server' }]);
  const bare = Setup.settings('floqix', 'floqix', 2222, { container: container({ binds: ['floqix-claude:/home/claude/.claude'] }), imageEnv: [] });
  assert.deepEqual(bare.HostConfig.Binds, ['floqix-claude:/home/claude/.claude', 'floqix-workspace:/workspace', 'floqix-server:/var/lib/host-server']);
});

test('takes the host’s name as an address only when the app would', () => {
  assert.equal(Setup.nameOf('DESKTOP-4F2K9QZ\r\n'), 'DESKTOP-4F2K9QZ');
  assert.equal(Setup.nameOf('my-mac.local'), 'my-mac.local');
  for (const text of [undefined, '', '$(hostname)', 'my_pc', '-x', 'localhost', 'two words']) assert.equal(Setup.nameOf(text), null, text);
});

test('prints the line the app takes: the user, each address on the port, and the server’s key', () => {
  assert.equal(Setup.hostLine(['my-pc', '203.0.113.7'], 2222, HOST_KEY), `claude@my-pc:2222,203.0.113.7:2222 ${HOST_KEY}`);
  assert.equal(Setup.hostLine(['2001:db8::7'], 2223, HOST_KEY), `claude@[2001:db8::7]:2223 ${HOST_KEY}`);
});

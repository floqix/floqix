// Tests for the app's container on a host (appContainer.ts): its name, what Docker creates it
// with, and when the one there before is kept. scripts/container/check.ts starts one, with
// Docker.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AppContainer } from './appContainer.ts';
import type { Container } from './interfaces/Container.ts';
import type { MountSettings } from './interfaces/MountSettings.ts';
import { SetupProblem } from '../setupProblem.ts';
import { ThrownError } from '../../test-helpers/thrownError.ts';

const ID = 'a'.repeat(64);

// A container, as Docker says of it, with what's given in place of the rest: the folder of the
// host's that it has mounted among them (folder).
function container(given: { image?: string; env?: string[]; binds?: string[]; mounts?: MountSettings[]; port?: string; running?: boolean; folder?: string } = {}): Container {
  return {
    Id: ID,
    Image: given.image ?? 'sha256:new',
    Config: { Image: 'ghcr.io/floqix/floqix', Env: given.env ?? [] },
    State: { Running: given.running ?? true },
    HostConfig: {
      Binds: given.binds,
      Mounts: given.mounts,
      PortBindings: given.port === undefined ? {} : { '2222/tcp': [{ HostPort: given.port }] },
    },
    Mounts: [{ Source: '/var/lib/docker/volumes/floqix-home/_data', Destination: '/home/claude' }, ...(given.folder ? [{ Source: given.folder, Destination: '/home/claude/mount' }] : [])],
    NetworkSettings: { Ports: {} },
  };
}

test('names the container floqix unless it’s told a name Docker would take, which goes in its volumes’ names', () => {
  // Given
  const texts = [undefined, '', 'floqix-check-a1b2c3-ssh'];

  // When
  const names = texts.map(AppContainer.nameOf);

  // Then
  assert.deepEqual(names, ['floqix', 'floqix', 'floqix-check-a1b2c3-ssh']);
});

test('refuses a name for the container that Docker wouldn’t take', () => {
  // Given
  const texts = ['/etc:/x', 'a:b', '-floqix', 'x', 'two words', '../up'];

  // When
  const refused = texts.filter((text) => ThrownError.of(() => AppContainer.nameOf(text)) instanceof SetupProblem);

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
  const kept = cases.map(({ before, image, port }) => AppContainer.reusable(before, image, { port }));

  // Then
  assert.deepEqual(kept, [true, true]);
});

test('recreates the container when it’s from another image, or has the server on another port or none', () => {
  // Given
  // The container there before, and the image and the port asked for.
  const cases = [
    { before: container({ port: '2222' }), image: 'sha256:newer', port: 2222 },
    { before: container({ port: '2222' }), image: 'sha256:new', port: 2223 },
    { before: container(), image: 'sha256:new', port: 2222 },
  ];

  // When
  const kept = cases.map(({ before, image, port }) => AppContainer.reusable(before, image, { port }));

  // Then
  assert.deepEqual(kept, [false, false, false]);
});

test('keeps the container there before when it has the folder mounted that it’s to have, or isn’t told of one', () => {
  // Given
  // The folder the container there before has, and the one asked for, where '' is none.
  const cases = [{ folder: '/srv/data', mount: '/srv/data' }, { folder: 'C:\\data', mount: 'C:/data' }, { mount: '' }, { folder: '/srv/data' }];

  // When
  const kept = cases.map(({ folder, mount }) => AppContainer.reusable(container({ port: '2222', folder }), 'sha256:new', { port: 2222, mount }));

  // Then
  assert.deepEqual(kept, [true, true, true, true]);
});

test('recreates the container when it’s to have another folder mounted than it has, or none', () => {
  // Given
  // The folder the container there before has, and the one asked for, where '' is none.
  const cases = [{ mount: '/srv/data' }, { folder: '/srv/old', mount: '/srv/data' }, { folder: '/srv/old', mount: '' }];

  // When
  const kept = cases.map(({ folder, mount }) => AppContainer.reusable(container({ port: '2222', folder }), 'sha256:new', { port: 2222, mount }));

  // Then
  assert.deepEqual(kept, [false, false, false]);
});

test('creates the container with its volumes, restarting unless stopped, with the server published', () => {
  // Given
  // No container before it, whose volumes and environment variables it would keep.

  // When
  const made = AppContainer.settings('floqix', 'ghcr.io/floqix/floqix', { port: 2222 });

  // Then
  const expected = {
    Image: 'ghcr.io/floqix/floqix',
    Env: [],
    ExposedPorts: { '2222/tcp': {} },
    HostConfig: {
      Binds: ['floqix-home:/home/claude', 'floqix-claude:/home/claude/.claude', 'floqix-workspace:/workspace', 'floqix-server:/var/lib/host-server'],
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
  // No container before it, whose volumes and environment variables it would keep.

  // When
  const made = AppContainer.settings('floqix', 'floqix', { port: 0 });

  // Then
  assert.deepEqual(made.HostConfig.PortBindings, { '2222/tcp': [{ HostPort: '' }] });
});

test("recreated, it keeps the volumes and the environment variables the container before was given, and nothing of its image's", () => {
  // Given
  const old = container({
    env: ['PATH=/usr/bin', 'LANG=C.UTF-8', 'CLAUDE_CODE_OAUTH_TOKEN=token', 'FLOQIX_KEY=old'],
    binds: ['my-claude:/home/claude/.claude', 'C:\\Users\\me\\code:/workspace:rw'],
    mounts: [{ Target: '/var/lib/host-server' }],
  });

  // When
  const made = AppContainer.settings('floqix', 'ghcr.io/floqix/floqix', { port: 2222, old: { container: old, imageEnv: ['PATH=/usr/bin', 'LANG=C.UTF-8'] } });

  // Then
  const expected = {
    Image: 'ghcr.io/floqix/floqix',
    Env: ['CLAUDE_CODE_OAUTH_TOKEN=token'],
    ExposedPorts: { '2222/tcp': {} },
    HostConfig: {
      Binds: ['my-claude:/home/claude/.claude', 'C:\\Users\\me\\code:/workspace:rw', 'floqix-home:/home/claude'],
      Mounts: [{ Target: '/var/lib/host-server' }],
      RestartPolicy: { Name: 'unless-stopped' },
      PortBindings: { '2222/tcp': [{ HostPort: '2222' }] },
      LogConfig: { Type: 'json-file', Config: { 'max-size': '10m', 'max-file': '3' } },
    },
  };
  assert.deepEqual(made, expected);
});

test('recreated, it adds the volumes the container before didn’t have', () => {
  // Given
  const old = container({ binds: ['floqix-claude:/home/claude/.claude'] });

  // When
  const made = AppContainer.settings('floqix', 'floqix', { port: 2222, old: { container: old, imageEnv: [] } });

  // Then
  assert.deepEqual(made.HostConfig.Binds, [
    'floqix-claude:/home/claude/.claude',
    'floqix-home:/home/claude',
    'floqix-workspace:/workspace',
    'floqix-server:/var/lib/host-server',
  ]);
});

test('mounts the folder it’s given in the home folder, as a bind mount, which Docker refuses when it isn’t there', () => {
  // Given
  const mount = '/srv/my data';

  // When
  const made = AppContainer.settings('floqix', 'floqix', { port: 2222, mount });

  // Then
  assert.deepEqual(made.HostConfig.Mounts, [{ Type: 'bind', Source: '/srv/my data', Target: '/home/claude/mount' }]);
});

test('recreated, it keeps the folder the container before had, unless it’s given another, or none', () => {
  // Given
  const old = { container: container({ mounts: [{ Type: 'bind', Source: '/srv/old', Target: '/home/claude/mount' }] }), imageEnv: [] };

  // When
  const mounted = [undefined, '/srv/new', ''].map((mount) => AppContainer.settings('floqix', 'floqix', { port: 2222, mount, old }).HostConfig.Mounts.map(({ Source }) => Source));

  // Then
  assert.deepEqual(mounted, [['/srv/old'], ['/srv/new'], []]);
});

test('recreated, it takes the folder it’s given in place of one that docker run mounted with -v', () => {
  // Given
  const old = { container: container({ binds: ['/srv/old:/home/claude/mount', 'floqix-claude:/home/claude/.claude'] }), imageEnv: [] };

  // When
  const made = AppContainer.settings('floqix', 'floqix', { port: 2222, mount: '/srv/new', old });

  // Then
  assert.deepEqual(made.HostConfig.Binds[0], 'floqix-claude:/home/claude/.claude');
});

test('says what to do about a folder that Docker couldn’t mount', () => {
  // Given
  const reasons = [
    'Docker couldn’t POST /containers/create: invalid mount config for type "bind": bind source path does not exist: /srv/data',
    'Mounts denied: \nThe path /srv/data is not shared from the host and is not known to Docker.\nYou can configure shared paths from Docker -> Preferences... -> Resources -> File Sharing.',
  ];

  // When
  const problems = reasons.map((why) => AppContainer.notMounted(why, '/srv/data')?.message);

  // Then
  assert.deepEqual(problems, [
    "There's no folder at /srv/data on this host. Create it, then run the command again. Or enter another folder in the app, then run the command it shows.",
    "Docker Desktop doesn't share /srv/data with containers. Add it in Docker Desktop's settings, under Resources > File sharing, then run the command again.",
  ]);
});

test('leaves what Docker said as it is when it isn’t about the folder, or there’s none', () => {
  // Given
  const cases = [{ why: 'no space left on device', mount: '/srv/data' }, { why: 'bind source path does not exist: /gone' }];

  // When
  const problems = cases.map(({ why, mount }) => AppContainer.notMounted(why, mount));

  // Then
  assert.deepEqual(problems, [undefined, undefined]);
});

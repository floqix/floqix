// Tests for how the Add a host popup sets up a new host (hostSetup.ts): the snippets that
// run host-server setup from the container's image, and their one-line copies. npm test
// runs them. host/scripts/check.ts runs setup itself, as the snippets do.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HostSetup } from './hostSetup.ts';

// The shell's mark that a command goes on to the next line, for each system.
const LINE_CONTINUATION = { linux: '\\', macos: '\\', windows: '`' };

// An app key, as AppKey gives it.
const KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGpUuZ1uGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0cWz9X floqix-app';

// docker run as each snippet has it on one line, after sudo on Linux.
const RUN = `docker run --rm --pull always -u root -v /var/run/docker.sock:/var/run/docker.sock -e "FLOQIX_NAME=$(hostname)" ghcr.io/floqix/floqix setup "${KEY}"`;

test('the systems come in the order their tiles show', () => {
  // Given
  // The popup lays its tiles out from SYSTEMS, in its order.

  // When
  const systems = [...HostSetup.SYSTEMS];

  // Then
  assert.deepEqual(systems, ['linux', 'macos', 'windows']);
});

test('each system has a guide, and nothing else has one', () => {
  // Given
  const systems = [...HostSetup.SYSTEMS].sort();

  // When
  const guided = Object.keys(HostSetup.GUIDES).sort();

  // Then
  assert.deepEqual(guided, systems);
});

test("each snippet runs setup from the newest published image, as root with Docker's socket, with the host's name and the app's key", () => {
  // Given
  const systems = HostSetup.SYSTEMS;

  // When
  const snippets = systems.map((system) => ({ system, snippet: HostSetup.snippet(system, KEY) }));

  // Then
  // docker run's parts, each on a line of its own, with the image GitHub publishes.
  const parts = [
    'docker run --rm --pull always -u root ',
    '  -v /var/run/docker.sock:/var/run/docker.sock ',
    '  -e "FLOQIX_NAME=$(hostname)" ',
    '  ghcr.io/floqix/floqix setup ',
    `  "${KEY}"`,
  ];
  const found = snippets.map(({ system, snippet }) => ({
    system,
    missing: parts.filter((part) => !snippet.includes(part)),
    endsWithKey: snippet.endsWith(`"${KEY}"`),
  }));
  const expected = systems.map((system) => ({ system, missing: [], endsWithKey: true }));
  assert.deepEqual(found, expected);
});

test("docker run goes on to the key's line with the shell's own mark", () => {
  // Given
  const systems = HostSetup.SYSTEMS;

  // When
  const snippets = systems.map((system) => ({ system, snippet: HostSetup.snippet(system, KEY) }));

  // Then
  // For each snippet: whether it has docker run, the lines from there to the key's that
  // don't go on with the shell's mark, and whether the key's line, the last, goes on too.
  const found = snippets.map(({ system, snippet }) => {
    const lines = snippet.split('\n');
    const first = lines.findIndex((line) => line.includes('docker run'));
    return {
      system,
      runs: first >= 0,
      notContinued: lines.slice(first, -1).filter((line) => !line.endsWith(` ${LINE_CONTINUATION[system]}`)),
      lastContinued: Boolean(lines.at(-1)?.endsWith(LINE_CONTINUATION[system])),
    };
  });
  const expected = systems.map((system) => ({ system, runs: true, notContinued: [], lastContinued: false }));
  assert.deepEqual(found, expected);
});

test('Linux installs Docker when it is missing, and runs it with sudo', () => {
  // Given
  const system = 'linux';

  // When
  const snippet = HostSetup.snippet(system, KEY);

  // Then
  assert.match(snippet, /^command -v docker >\/dev\/null \|\|\n {2}curl -fsSL https:\/\/get\.docker\.com \| sudo sh\nsudo docker run /);
});

test('macOS and Windows go straight to docker run, without sudo, as they need neither', () => {
  // Given
  const systems = ['macos', 'windows'] as const;

  // When
  const snippets = systems.map((system) => ({ system, snippet: HostSetup.snippet(system, KEY) }));

  // Then
  const found = snippets.map(({ system, snippet }) => ({ system, startsWithRun: snippet.startsWith('docker run '), sudo: snippet.includes('sudo') }));
  const expected = systems.map((system) => ({ system, startsWithRun: true, sudo: false }));
  assert.deepEqual(found, expected);
});

test("no snippet changes the host's own system: no SSH server, keys or rules of its own", () => {
  // Given
  const systems = HostSetup.SYSTEMS;

  // When
  const snippets = systems.map((system) => HostSetup.snippet(system, KEY));

  // Then
  assert.doesNotMatch(snippets.join('\n'), /authorized_keys|sudoers|\.ssh|usermod|Add-WindowsCapability|Start-Service|icacls|ProgramData/);
});

test('a PC takes its snippet in PowerShell, with no administrator', () => {
  // Given
  const guide = HostSetup.GUIDES.windows;

  // When
  const pasteInto = guide.pasteInto;

  // Then
  assert.equal(pasteInto, 'PowerShell');
});

test("Linux's guide says to let the port in first on AWS or another cloud", () => {
  // Given
  const guide = HostSetup.GUIDES.linux;

  // When
  const does = guide.does;

  // Then
  assert.match(does, /On AWS or another cloud, let in TCP port 2222 first, as in its security group\.$/);
});

test("Windows' guide says to let Docker Desktop take connections when Windows asks", () => {
  // Given
  const guide = HostSetup.GUIDES.windows;

  // When
  const does = guide.does;

  // Then
  assert.match(does, /If Windows asks whether Docker Desktop may take connections, allow it\.$/);
});

test('each guide says what its snippet does', () => {
  // Given
  const systems = HostSetup.SYSTEMS;

  // When
  const does = systems.map((system) => HostSetup.GUIDES[system].does);

  // Then
  const says = /starts the container, lets this app in, and prints the line to paste below\./;
  assert.deepEqual(
    does.map((text) => says.test(text)),
    systems.map(() => true),
  );
});

test('each snippet goes on the clipboard as the same command on one line', () => {
  // Given
  const systems = ['linux', 'macos', 'windows'] as const;

  // When
  const copied = systems.map((system) => HostSetup.oneLine(HostSetup.snippet(system, KEY)));

  // Then
  const expected = [`command -v docker >/dev/null || curl -fsSL https://get.docker.com | sudo sh; sudo ${RUN}`, RUN, RUN];
  assert.deepEqual(copied, expected);
});

test('what goes on the clipboard has no line break, even at its end, nor a tab or other control character, which terminals stop to ask about', () => {
  // Given
  const systems = HostSetup.SYSTEMS;

  // When
  const copied = systems.map((system) => HostSetup.oneLine(HostSetup.snippet(system, KEY)));

  // Then
  assert.doesNotMatch(copied.join(' '), /[\x00-\x1f\x7f]/);
});

test('a part of a snippet goes on one line too, as when it is selected and copied', () => {
  // Given
  const selected = [
    '-u root `\r\n  -v /var/run/docker.sock:/var/run/docker.sock `\r\n',
    '  curl -fsSL https://get.docker.com | sudo sh\nsudo docker run',
    'floqix setup',
  ];

  // When
  const copied = selected.map((text) => HostSetup.oneLine(text));

  // Then
  const expected = ['-u root -v /var/run/docker.sock:/var/run/docker.sock `', 'curl -fsSL https://get.docker.com | sudo sh; sudo docker run', 'floqix setup'];
  assert.deepEqual(copied, expected);
});

test("no line is too long for the popup to show whole, but the one with the app's key", () => {
  // Given
  const systems = HostSetup.SYSTEMS;

  // When
  const lines = systems.flatMap((system) => HostSetup.snippet(system, KEY).split('\n'));

  // Then
  const tooLong = lines.filter((line) => !line.includes(KEY) && line.length > 60);
  assert.deepEqual(tooLong, []);
});

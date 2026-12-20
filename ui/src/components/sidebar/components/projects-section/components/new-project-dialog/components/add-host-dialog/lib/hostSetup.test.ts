// Tests for how the Add a host popup sets up a new host (hostSetup.ts): the snippets that
// run host-server setup from the container's image, and their one-line copies. npm test
// runs them. host/scripts/check.ts runs setup itself, as the snippets do.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HostSetup } from './hostSetup.ts';

// The shell's mark that a command goes on to the next line, for each system.
const GOES_ON = { linux: '\\', macos: '\\', windows: '`' };

// An app key, as AppKey gives it.
const KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGpUuZ1uGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0cWz9X floqix-app';

// docker run as each snippet has it on one line, after sudo on Linux.
const RUN = `docker run --rm --pull always -u root -v /var/run/docker.sock:/var/run/docker.sock -e "FLOQIX_NAME=$(hostname)" ghcr.io/floqix/floqix setup "${KEY}"`;

const snippets = () => HostSetup.SYSTEMS.map((system) => ({ system, snippet: HostSetup.snippet(system, KEY) }));

test('each system has a guide, in the order its tile shows', () => {
  assert.deepEqual([...HostSetup.SYSTEMS], ['linux', 'macos', 'windows']);
  assert.deepEqual(Object.keys(HostSetup.GUIDES).sort(), [...HostSetup.SYSTEMS].sort());
});

test("each snippet runs setup from the newest published image, as root with Docker's socket, with the host's name and the app's key", () => {
  assert.equal(HostSetup.IMAGE, 'ghcr.io/floqix/floqix');
  for (const { system, snippet } of snippets()) {
    for (const part of [
      'docker run --rm --pull always -u root ',
      '  -v /var/run/docker.sock:/var/run/docker.sock ',
      '  -e "FLOQIX_NAME=$(hostname)" ',
      `  ${HostSetup.IMAGE} setup `,
      `  "${KEY}"`,
    ]) {
      assert.ok(snippet.includes(part), `${system}: ${part}`);
    }
    assert.ok(snippet.endsWith(`"${KEY}"`), system);
  }
});

test("docker run goes on to the key's line with the shell's own mark", () => {
  for (const { system, snippet } of snippets()) {
    const lines = snippet.split('\n');
    const first = lines.findIndex((line) => line.includes('docker run'));
    assert.ok(first >= 0, system);
    for (const line of lines.slice(first, -1)) assert.ok(line.endsWith(` ${GOES_ON[system]}`), `${system}: ${line}`);
    assert.ok(!lines.at(-1)?.endsWith(GOES_ON[system]), system);
  }
});

test('Linux installs Docker when it is missing, and runs it with sudo, as the others need not', () => {
  const linux = HostSetup.snippet('linux', KEY);
  assert.match(linux, /^command -v docker >\/dev\/null \|\|\n {2}curl -fsSL https:\/\/get\.docker\.com \| sudo sh\nsudo docker run /);
  for (const system of ['macos', 'windows'] as const) {
    const snippet = HostSetup.snippet(system, KEY);
    assert.ok(snippet.startsWith('docker run '), system);
    assert.ok(!snippet.includes('sudo'), system);
  }
});

test("no snippet changes the host's own system: no SSH server, keys or rules of its own, and no administrator on a PC", () => {
  for (const { system, snippet } of snippets()) {
    assert.doesNotMatch(snippet, /authorized_keys|sudoers|\.ssh|usermod|Add-WindowsCapability|Start-Service|icacls|ProgramData/, system);
  }
  assert.equal(HostSetup.GUIDES.windows.pasteInto, 'PowerShell');
});

test('each guide says what its system may need before the app can reach it', () => {
  assert.match(HostSetup.GUIDES.linux.does, /On AWS or another cloud, let in TCP port 2222 first, as in its security group\.$/);
  assert.match(HostSetup.GUIDES.windows.does, /If Windows asks whether Docker Desktop may take connections, allow it\.$/);
  for (const system of HostSetup.SYSTEMS) assert.match(HostSetup.GUIDES[system].does, /starts the container, lets this app in, and prints the line to paste below\./, system);
});

test('each snippet goes on the clipboard as the same command on one line', () => {
  assert.equal(HostSetup.oneLine(HostSetup.snippet('linux', KEY)), `command -v docker >/dev/null || curl -fsSL https://get.docker.com | sudo sh; sudo ${RUN}`);
  assert.equal(HostSetup.oneLine(HostSetup.snippet('macos', KEY)), RUN);
  assert.equal(HostSetup.oneLine(HostSetup.snippet('windows', KEY)), RUN);
});

test('what goes on the clipboard has no line break, even at its end, nor a tab or other control character, which terminals stop to ask about', () => {
  for (const { system, snippet } of snippets()) {
    assert.doesNotMatch(HostSetup.oneLine(snippet), /[\x00-\x1f\x7f]/, system);
  }
});

test('a part of a snippet goes on one line too, as when it is selected and copied', () => {
  assert.equal(HostSetup.oneLine('-u root `\r\n  -v /var/run/docker.sock:/var/run/docker.sock `\r\n'), '-u root -v /var/run/docker.sock:/var/run/docker.sock `');
  assert.equal(HostSetup.oneLine('  curl -fsSL https://get.docker.com | sudo sh\nsudo docker run'), 'curl -fsSL https://get.docker.com | sudo sh; sudo docker run');
  assert.equal(HostSetup.oneLine('floqix setup'), 'floqix setup');
});

test("no line is too long for the popup to show whole, but the one with the app's key", () => {
  for (const { system, snippet } of snippets()) {
    for (const line of snippet.split('\n')) {
      if (!line.includes(KEY)) assert.ok(line.length <= 60, `${system}: ${line}`);
    }
  }
});

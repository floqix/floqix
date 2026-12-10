// Tests for how the Add a host popup sets up a new host and checks a host's IP address
// (hostSetup.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HostSetup } from './hostSetup.ts';

// The shell's mark that a command goes on to the next line, for each system.
const GOES_ON = { linux: '\\', macos: '\\', windows: '`' };

test('takes an IP address, or a name on the network, around spaces', () => {
  for (const address of ['192.168.1.20', ' 10.0.0.7 ', '255.255.255.255', 'fe80::1', '2001:db8::8a2e:370:7334', 'build-box', 'build-box.local']) {
    assert.equal(HostSetup.problemWith(address), undefined, address);
  }
});

test('asks for the address when there is none', () => {
  assert.equal(HostSetup.problemWith('   '), "Give the computer's IP address.");
});

test('turns down an address with a slip in it, a port or spaces', () => {
  for (const address of ['192.168.1', '192.168.1.256', '1.2.3.4.5', '192.168.1.20:22', 'build box', 'build-box.', '-box', 'http://10.0.0.7']) {
    assert.equal(HostSetup.problemWith(address), 'Write it as four numbers with dots between them, such as 192.168.1.20.', address);
  }
});

test('each system has a guide, in the order its tile shows', () => {
  assert.deepEqual([...HostSetup.SYSTEMS], ['linux', 'macos', 'windows']);
  assert.deepEqual(Object.keys(HostSetup.GUIDES).sort(), [...HostSetup.SYSTEMS].sort());
});

test('each snippet starts the container from the published image, as host/CLAUDE.md does', () => {
  for (const system of HostSetup.SYSTEMS) {
    const snippet = HostSetup.GUIDES[system].snippet;
    for (const part of [
      'docker run -d --name agentic-ide',
      '--restart unless-stopped',
      '-v agentic-ide-claude:/home/claude/.claude',
      '-v agentic-ide-workspace:/workspace',
      '-v agentic-ide-server:/var/lib/host-server',
      `  ${HostSetup.IMAGE}\n`,
    ]) {
      assert.ok(snippet.includes(part), `${system}: ${part}`);
    }
  }
  assert.equal(HostSetup.IMAGE, 'ghcr.io/floqix/floqix:latest');
});

test("docker run goes on to its image's line with the shell's own mark", () => {
  for (const system of HostSetup.SYSTEMS) {
    const lines = HostSetup.GUIDES[system].snippet.split('\n');
    const first = lines.findIndex((line) => line.includes('docker run'));
    const last = lines.findIndex((line) => line.includes(HostSetup.IMAGE));
    assert.ok(first >= 0 && last > first, system);
    for (const line of lines.slice(first, last)) assert.ok(line.endsWith(` ${GOES_ON[system]}`), `${system}: ${line}`);
    assert.ok(!lines[last]?.endsWith(GOES_ON[system]), system);
  }
});

test('Linux installs Docker when it is missing, and uses sudo as the others need not', () => {
  assert.match(HostSetup.GUIDES.linux.snippet, /^command -v docker >\/dev\/null \|\|\n {2}curl -fsSL https:\/\/get\.docker\.com \| sudo sh\n/);
  assert.match(HostSetup.GUIDES.linux.snippet, /\nsudo docker run /);
  assert.ok(!HostSetup.GUIDES.macos.snippet.includes('sudo'));
  assert.ok(!HostSetup.GUIDES.windows.snippet.includes('sudo'));
});

test('no line is too long for the popup to show whole', () => {
  for (const system of HostSetup.SYSTEMS) {
    for (const line of HostSetup.GUIDES[system].snippet.split('\n')) assert.ok(line.length <= 60, `${system}: ${line}`);
  }
});

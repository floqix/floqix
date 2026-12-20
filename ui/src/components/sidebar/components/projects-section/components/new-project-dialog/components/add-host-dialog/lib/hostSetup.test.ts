// Tests for how the Add a host popup sets up a new host (hostSetup.ts): the snippets that
// start the container and let in the app's key, and their one-line copies. npm test runs
// them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HostSetup } from './hostSetup.ts';

// The shell's mark that a command goes on to the next line, for each system.
const GOES_ON = { linux: '\\', macos: '\\', windows: '`' };

// An app key, as AppKey gives it.
const KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGpUuZ1uGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0cWz9X floqix-app';

const snippets = () => HostSetup.SYSTEMS.map((system) => ({ system, snippet: HostSetup.snippet(system, KEY) }));

test('each system has a guide, in the order its tile shows', () => {
  assert.deepEqual([...HostSetup.SYSTEMS], ['linux', 'macos', 'windows']);
  assert.deepEqual(Object.keys(HostSetup.GUIDES).sort(), [...HostSetup.SYSTEMS].sort());
});

test('each snippet takes away the container it made before, then starts it from the published image, as host/CLAUDE.md does', () => {
  for (const { system, snippet } of snippets()) {
    for (const part of [
      'docker rm -f floqix',
      'docker run -d --name floqix',
      '--restart unless-stopped',
      '-v floqix-claude:/home/claude/.claude',
      '-v floqix-workspace:/workspace',
      '-v floqix-server:/var/lib/host-server',
      `  ${HostSetup.IMAGE}\n`,
    ]) {
      assert.ok(snippet.includes(part), `${system}: ${part}`);
    }
    assert.ok(snippet.indexOf('docker rm -f floqix') < snippet.indexOf('docker run'), system);
  }
  assert.equal(HostSetup.IMAGE, 'ghcr.io/floqix/floqix:latest');
});

test("docker run goes on to its image's line with the shell's own mark", () => {
  for (const { system, snippet } of snippets()) {
    const lines = snippet.split('\n');
    const first = lines.findIndex((line) => line.includes('docker run'));
    const last = lines.findIndex((line) => line.includes(HostSetup.IMAGE));
    assert.ok(first >= 0 && last > first, system);
    for (const line of lines.slice(first, last)) assert.ok(line.endsWith(` ${GOES_ON[system]}`), `${system}: ${line}`);
    assert.ok(!lines[last]?.endsWith(GOES_ON[system]), system);
  }
});

test('Linux installs Docker when it is missing, and uses sudo as the others need not', () => {
  const linux = HostSetup.snippet('linux', KEY);
  assert.match(linux, /^command -v docker >\/dev\/null \|\|\n {2}curl -fsSL https:\/\/get\.docker\.com \| sudo sh\n/);
  assert.match(linux, /\nsudo docker run /);
  assert.ok(!HostSetup.snippet('macos', KEY).includes('sudo'));
  assert.ok(!HostSetup.snippet('windows', KEY).includes('sudo'));
});

test("each snippet lets in the app's key with restrict, to run the connect command alone", () => {
  const linux = HostSetup.snippet('linux', KEY);
  assert.ok(linux.includes(`K='${KEY}'`));
  assert.ok(linux.includes('K="restrict,command=\\"sudo -n $C\\" $K"'));
  assert.ok(linux.includes('C="$D exec -i floqix host-server connect"'));
  const mac = HostSetup.snippet('macos', KEY);
  assert.ok(mac.includes('K="restrict,command=\\"$C\\" $K"'));
  const windows = HostSetup.snippet('windows', KEY);
  assert.ok(windows.includes(`$k = '${KEY}'`));
  assert.ok(windows.includes('$k = "restrict,command=""$c"" $k"'));
  assert.ok(windows.includes("$c = 'docker exec -i floqix host-server connect'"));
});

test('on Linux, sudo allows that one command, and the login joins no docker group', () => {
  const linux = HostSetup.snippet('linux', KEY);
  assert.ok(linux.includes('echo "$U ALL=(root) NOPASSWD: $C" |\n  sudo tee /etc/sudoers.d/floqix >/dev/null'));
  assert.ok(linux.includes('sudo chmod 440 /etc/sudoers.d/floqix'));
  assert.ok(!/usermod|docker group|gpasswd/.test(linux));
});

test('the key goes in the authorized keys once, readable by their owner alone', () => {
  for (const system of ['linux', 'macos'] as const) {
    const snippet = HostSetup.snippet(system, KEY);
    assert.ok(snippet.includes('mkdir -p ~/.ssh && chmod 700 ~/.ssh'), system);
    assert.ok(snippet.includes('grep -qxF "$K" ~/.ssh/authorized_keys 2>/dev/null ||\n  echo "$K" >> ~/.ssh/authorized_keys'), system);
    assert.ok(snippet.includes('chmod 600 ~/.ssh/authorized_keys'), system);
  }
  const windows = HostSetup.snippet('windows', KEY);
  assert.ok(windows.includes('if (-not ((Get-Content $f -EA 0) -contains $k)) {\n  Add-Content -LiteralPath $f $k }'));
  assert.ok(windows.includes("/grant '*S-1-5-32-544:F' /grant '*S-1-5-18:F'"));
});

test('each snippet ends by printing the line to paste: the user, the addresses and the SSH key', () => {
  for (const system of ['linux', 'macos'] as const) {
    const snippet = HostSetup.snippet(system, KEY);
    assert.ok(snippet.endsWith('P=$(curl -fsS https://checkip.amazonaws.com)\nH=$(cut -d\' \' -f1,2 /etc/ssh/ssh_host_ed25519_key.pub)\necho "$U@$L,$P $H"'), system);
  }
  assert.ok(HostSetup.snippet('windows', KEY).endsWith('"$env:USERNAME@$l,$p $($h[0]) $($h[1])"'));
});

test('each snippet goes on the clipboard as the same commands on one line', () => {
  const run =
    'docker run -d --name floqix --restart unless-stopped -v floqix-claude:/home/claude/.claude -v floqix-workspace:/workspace -v floqix-server:/var/lib/host-server ghcr.io/floqix/floqix:latest';
  const linux = HostSetup.oneLine(HostSetup.snippet('linux', KEY));
  assert.ok(linux.startsWith(`command -v docker >/dev/null || curl -fsSL https://get.docker.com | sudo sh; sudo docker rm -f floqix >/dev/null 2>&1; sudo ${run}; `));
  assert.ok(linux.includes('; echo "$U ALL=(root) NOPASSWD: $C" | sudo tee /etc/sudoers.d/floqix >/dev/null; '));
  assert.ok(linux.endsWith('; echo "$U@$L,$P $H"'));
  const windows = HostSetup.oneLine(HostSetup.snippet('windows', KEY));
  assert.ok(windows.includes('; if (-not (Get-Service sshd -EA 0)) { Add-WindowsCapability -Online -Name $n }; '));
  assert.ok(windows.includes("; icacls.exe $f /inheritance:r /grant '*S-1-5-32-544:F' /grant '*S-1-5-18:F' | Out-Null; "));
});

test('what goes on the clipboard has no line break, even at its end, nor a tab or other control character, which terminals stop to ask about', () => {
  for (const { system, snippet } of snippets()) {
    assert.doesNotMatch(HostSetup.oneLine(snippet), /[\x00-\x1f\x7f]/, system);
  }
});

test('a part of a snippet goes on one line too, as when it is selected and copied', () => {
  assert.equal(HostSetup.oneLine('unless-stopped `\r\n  -v floqix-claude:/home/claude/.claude `\r\n'), 'unless-stopped -v floqix-claude:/home/claude/.claude `');
  assert.equal(HostSetup.oneLine('  ghcr.io/floqix/floqix:latest\nipconfig getifaddr en0'), 'ghcr.io/floqix/floqix:latest; ipconfig getifaddr en0');
  assert.equal(HostSetup.oneLine('floqix:latest'), 'floqix:latest');
});

test("no line is too long for the popup to show whole, but the one with the app's key", () => {
  for (const { system, snippet } of snippets()) {
    for (const line of snippet.split('\n')) {
      if (!line.includes(KEY)) assert.ok(line.length <= 60, `${system}: ${line}`);
    }
  }
});

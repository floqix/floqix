// Checks setting an SSH host up, end to end, with Docker (see "Checking a change" in CLAUDE.md,
// beside scripts/): site/host.sh, run as the app's command runs it, on a host that is a
// container with systemd (see CheckSshHost), and then an app's key logging in, as the
// container's check (container/check.ts) does for the container. It runs on each
// distribution, or on the ones named:
//
//   node scripts/ssh-host/check.ts [ubuntu] [fedora]
//
// It can't check SELinux, which a container doesn't enforce. What it makes in Docker goes when
// it ends, as what the container's check makes does.
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import type { Requests } from '../../src/protocol/interfaces/Requests.ts';
import { PairingCode } from '../../src/pairing-code/pairingCode.ts';
import { Protocol } from '../../src/protocol/protocol.ts';
import { Wait } from '../../src/test-helpers/wait.ts';
import { CheckArchive } from '../lib/checkArchive.ts';
import { CheckSshHost } from './check-ssh-host/checkSshHost.ts';
import { CheckResources } from '../lib/checkResources.ts';
import { CheckStep } from '../lib/checkStep.ts';
import { SshClient } from '../lib/sshClient.ts';

const HOST_KEY = '/home/dev/.floqix/data/ssh/host_ed25519_key.pub';

// What an app asks the host server first, what it asks for the host's health, checked now, and for
// the events that its event bus received, and what it has it update itself with.
const HELLO = JSON.stringify({ id: 1, method: 'hello', params: { protocol: Protocol.VERSION } });
const CHECK_NOW = JSON.stringify({ id: 2, method: 'health', params: { now: true } });
const LIST_EVENTS = JSON.stringify({ id: 2, method: 'busEvents', params: { limit: 100 } });
const UPDATE = JSON.stringify({ id: 2, method: 'update', params: {} });

// What an app has it keep a copy of, a skill; and what an app from before has it copy to the project
// whose folder is dev's home folder, the same skill, and what clears that folder of it again.
const SKILL = { name: 'hello', files: [{ path: 'SKILL.md', data: Buffer.from('Say hi.').toString('base64'), executable: false }] };
const WRITE_SKILL = JSON.stringify({ id: 2, method: 'writeCopy', params: SKILL });
const HOME_PROJECT = { folder: '/home/dev', app: 'check' };
const COPY_SKILL = JSON.stringify({ id: 2, method: 'copyToFloqixFolder', params: { ...HOME_PROJECT, skills: [SKILL], plugins: [], mcpServers: [] } });
const CLEAR_FOLDER = JSON.stringify({ id: 2, method: 'clearFloqixFolder', params: HOME_PROJECT });

// What a host server at version, of which this checkout's has none, answers hello.
function helloFrom(version = '') {
  return { id: 1, result: { protocol: Protocol.VERSION, version, keepsCopies: true, loadsCopies: true, updatesItself: true } };
}

function newCode() {
  return randomBytes(16).toString('hex');
}

// Sets up, and checks, a new host of the distribution called distribution, named name.
async function main(name: string, distribution: string) {
  const host = new CheckSshHost(name);
  // It logs in to the host from the host itself, which has OpenSSH's client.
  const client = new SshClient(name);
  let keyA = '';
  let hostKey = '';

  await CheckStep.run(`starts a host that runs ${distribution}`, () => {
    const known = CheckSshHost.DISTRIBUTIONS.get(distribution);
    if (!known) throw new Error(`There's no distribution called ${distribution}.`);
    host.start(known);
  });

  await CheckStep.run('replaces the user that an earlier version created for the app', () => {
    host.root("useradd --system --create-home --home-dir /home/floqix --shell /bin/sh --password '*' --comment 'The Floqix app' floqix && touch /etc/sudoers.d/floqix");
    keyA = client.generateAppKey('/tmp/app_a');
    const ran = host.setUp('dev', keyA, newCode());
    assert.equal(ran.status, 0, ran.printed);
    assert.match(ran.printed, /This host is ready\. The app connects to the Floqix server on port 2222/);
    assert.match(ran.printed, /Claude will run here as dev\./);
    assert.equal(host.root('id -u floqix'), host.root('id -u dev'));
    assert.equal(host.root('ls -d /home/floqix /etc/sudoers.d/floqix 2>/dev/null || echo gone'), 'gone');
    hostKey = host.root(`cut -d ' ' -f 1,2 ${HOST_KEY}`);
  });

  await CheckStep.run('runs the server and its SSH server as the user, whose name stays theirs', () => {
    assert.equal(host.as('dev', 'whoami'), 'dev');
    assert.match(host.root("ps -eo user:20,args | grep '[s]shd.*-p 2222'"), /^dev\s/);
    assert.equal(host.as('dev', 'stat -c "%U %a" ~/.floqix'), 'dev 700');
    assert.equal(host.as('dev', 'ls ~/.floqix'), 'bin\ndata\nnode\nserver');
    assert.equal(host.as('dev', 'systemctl --user is-enabled floqix'), 'enabled');
  });

  await CheckStep.run('logs the app in over SSH with its key, to the host server alone', () => {
    const hello = client.logIn(name, hostKey, '/tmp/app_a');
    assert.equal(hello.status, 0, hello.stderr);
    assert.deepEqual(JSON.parse(hello.stdout.split('\n')[0] ?? ''), helloFrom());
    const command = client.logIn(name, hostKey, '/tmp/app_a', { command: ['id'], input: '' });
    assert.doesNotMatch(command.stdout, /uid=/);
    const forward = client.logIn(name, hostKey, '/tmp/app_a', { extra: ['-W', 'localhost:22'], input: '' });
    assert.equal(forward.status, 255, forward.stderr);
    client.generateAppKey('/tmp/app_b');
    assert.match(client.logIn(name, hostKey, '/tmp/app_b').stderr, /Permission denied \(publickey\)/);
    for (const user of ['root', 'dev']) assert.match(client.logIn(name, hostKey, '/tmp/app_a', { user }).stderr, /Permission denied/, user);
  });

  await CheckStep.run('checks its own health, which only claude fails, as there’s no Claude Code yet', () => {
    // The server's answer to health.
    const { result } = host.ask([HELLO, CHECK_NOW], 5)[1] as { result?: Requests['health']['result'] };
    const found = result?.report?.results?.map(({ check, problem }) => `${check}: ${problem ?? 'passes'}`);
    assert.deepEqual([result?.report?.failed, found], [['claude'], ['process: passes', 'disk: passes', 'memory: passes', 'claude-code: not-installed']]);
  });

  await CheckStep.run('stores the events that its event bus receives, of which there are none yet', () => {
    const [, answer] = host.ask([HELLO, LIST_EVENTS], 2);
    assert.match(JSON.stringify(answer), /^\{"id":2,"result":\{"list":\{"events":\[\],"count":0,/);
    assert.equal(host.as('dev', 'ls ~/.floqix/data/bus-events.db | wc -l'), '1');
  });

  await CheckStep.run('goes on as it was when it’s set up again, for a second app, which it pairs with once', () => {
    const before = host.serverPid();
    const keyC = client.generateAppKey('/tmp/app_c');
    const code = newCode();
    const ran = host.setUp('dev', keyC, code);
    assert.equal(ran.status, 0, ran.printed);
    assert.equal(host.serverPid(), before);
    const paired = client.pair(name, '/tmp/app_c', keyC);
    assert.equal(paired.shown, hostKey);
    assert.deepEqual(paired.answer, { id: 2, result: { proof: PairingCode.proofOf(code, paired.nonce, hostKey), user: 'dev' } });
    assert.match(JSON.stringify(client.pair(name, '/tmp/app_c', keyC).answer), /No pairing code is kept for this key/);
    assert.equal(client.logIn(name, hostKey, '/tmp/app_a').status, 0);
  });

  await CheckStep.run('goes on as it was when another port is already in use, or not one it can listen on', () => {
    const before = host.serverPid();
    host.root("systemd-run --quiet --unit taken /home/dev/.floqix/node/bin/node -e 'require(\"net\").createServer().listen(2300)' && sleep 1");
    const taken = host.setUp('dev', keyA, newCode(), '2300');
    assert.equal(taken.status, 1, taken.printed);
    assert.match(taken.printed, /Port 2300 is already in use on this host/);
    const low = host.setUp('dev', keyA, newCode(), '80');
    assert.match(low.printed, /can't listen on port 80/);
    assert.equal(host.serverPid(), before);
    assert.equal(client.logIn(name, hostKey, '/tmp/app_a').status, 0);
  });

  await CheckStep.run('moves to another port, and back, keeping its keys', () => {
    assert.equal(host.setUp('dev', keyA, newCode(), '2301').status, 0);
    assert.match(host.root("ps -eo args | grep '[s]shd.*floqix'"), /-p 2301 /);
    assert.equal(host.setUp('dev', keyA, newCode()).status, 0);
    assert.equal(client.logIn(name, hostKey, '/tmp/app_a').status, 0);
  });

  await CheckStep.run('says that its own port is in use when another program took it first, and has it back once that has stopped', () => {
    host.as('dev', 'systemctl --user stop floqix');
    // On IPv4 alone, as a program may, which leaves sshd the port on IPv6.
    host.root("systemd-run --quiet --unit first /home/dev/.floqix/node/bin/node -e 'require(\"net\").createServer().listen(2222, \"0.0.0.0\")' && sleep 1");
    host.as('dev', 'systemctl --user start floqix && sleep 3');
    const taken = host.setUp('dev', keyA, newCode());
    assert.equal(taken.status, 1, taken.printed);
    assert.match(taken.printed, /Port 2222 is already in use on this host/);
    host.root('systemctl stop first');
    assert.equal(host.setUp('dev', keyA, newCode()).status, 0);
    assert.equal(client.logIn(name, hostKey, '/tmp/app_a').status, 0);
  });

  await CheckStep.run('keeps a copy of a skill beside its own files', () => {
    assert.deepEqual(host.ask([HELLO, WRITE_SKILL], 2), [helloFrom(), { id: 2, result: {} }]);
    assert.equal(host.as('dev', 'cat ~/.floqix/copies/versions/*/hello/SKILL.md'), 'Say hi.');
    assert.equal(host.as('dev', 'stat -c "%U %a" ~/.floqix/copies'), 'dev 700');
  });

  await CheckStep.run('copies a skill beside its own files for an app from before, for a project whose folder is the home folder', () => {
    assert.deepEqual(host.ask([HELLO, COPY_SKILL], 2), [helloFrom(), { id: 2, result: {} }]);
    assert.equal(host.as('dev', 'cat ~/.floqix/skills/hello/SKILL.md'), 'Say hi.');
    assert.equal(client.logIn(name, hostKey, '/tmp/app_a').status, 0);
  });

  await CheckStep.run('updates itself in place when the app asks, with nothing to run there, and restarts as the newer version', async () => {
    host.offerUpdate(CheckArchive.pack(CheckArchive.NEWER));
    await Wait.until(() => host.ask([HELLO], 0).length > 0, 30000);
    assert.deepEqual(host.ask([HELLO, UPDATE], 10), [helloFrom(), { id: 2, result: { version: CheckArchive.NEWER } }]);
    await Wait.until(() => host.ask([HELLO], 0).length > 0, 30000);
    assert.deepEqual(host.ask([HELLO], 0), [helloFrom(CheckArchive.NEWER)]);
    assert.equal(client.logIn(name, hostKey, '/tmp/app_a').status, 0);
    // Its own files, and the project's copies, with their record.
    assert.equal(host.as('dev', 'ls ~/.floqix'), 'CLAUDE.md\nbin\ncopies\ncopies.json\ndata\nnode\nserver\nskills');
    assert.equal(host.as('dev', 'ls -d /tmp/floqix-update-* 2>/dev/null || echo none'), 'none');
  });

  await CheckStep.run('clears that project’s copies from there, and nothing of its own', () => {
    assert.deepEqual(host.ask([HELLO, CLEAR_FOLDER], 2), [helloFrom(CheckArchive.NEWER), { id: 2, result: {} }]);
    assert.equal(host.as('dev', 'ls ~/.floqix'), 'bin\ncopies\ndata\nnode\nserver');
    assert.equal(client.logIn(name, hostKey, '/tmp/app_a').status, 0);
  });

  await CheckStep.run('goes on as it was when it’s set up again with the version it has updated itself to', () => {
    host.publishUpdate();
    const before = host.serverPid();
    const ran = host.setUp('dev', keyA, newCode());
    assert.equal(ran.status, 0, ran.printed);
    assert.equal(host.serverPid(), before);
  });

  await CheckStep.run('refuses a second user, and is undone as host.sh says, for root to be set up', () => {
    const root = host.setUp('root', keyA, newCode());
    assert.match(root.printed, /already runs Claude on this host as dev/);
    // What dev has of their own, which undoing it leaves.
    host.as('dev', 'echo kept > ~/kept; nohup sleep 987 >/dev/null 2>&1 &');
    host.as('dev', 'systemctl --user disable --now floqix && rm -rf ~/.floqix ~/.config/systemd/user/floqix.service && sudo userdel --force floqix');
    assert.equal(host.root("id floqix 2>/dev/null || echo gone; cat /home/dev/kept; ps -eo user,args | grep '[s]leep 987' | tr -s ' '"), 'gone\nkept\ndev sleep 987');
    const ran = host.setUp('root', keyA, newCode());
    assert.equal(ran.status, 0, ran.printed);
    const rootKey = host.root("cut -d ' ' -f 1,2 /root/.floqix/data/ssh/host_ed25519_key.pub");
    const hello = client.logIn(name, rootKey, '/tmp/app_a');
    assert.equal(hello.status, 0, hello.stderr);
    assert.match(client.logIn(name, rootKey, '/tmp/app_a', { user: 'root' }).stderr, /Permission denied/);
  });
}

const asked = process.argv.slice(2);
for (const distribution of asked.length > 0 ? asked : [...CheckSshHost.DISTRIBUTIONS.keys()]) {
  const name = CheckResources.newName();
  console.log(`Checking an SSH host that runs ${distribution}, as ${name}.`);
  try {
    await main(name, distribution);
  } catch (error) {
    console.log(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  } finally {
    CheckResources.remove(name);
  }
}
if (!process.exitCode) console.log('All checks passed.');

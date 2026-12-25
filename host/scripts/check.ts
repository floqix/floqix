// Builds the container's image and checks it end to end, with Docker (see "Checking a
// change" in CLAUDE.md, beside scripts/): the host server runs in it, and installs Claude
// Code, which isn't in the image, when the app asks, with Anthropic's own installer. The
// claude user installs a package with sudo, the server runs claude for a connection, keeps
// it running through a dropped connection and catches the next one up, ends each claude
// when the container stops, and keeps its records, Claude's sign-in and the claude user's
// home folder, with Claude Code in it, when the container is recreated. As claude signs
// in, the server has the app open its page, and brings the browser back to claude.
// host-server setup sets a host up as the app's command runs it, the app's key logs in to
// the container's SSH server, to the host server alone, and the host proves the one-time
// pairing code the command piped setup, once.
//
// The image, the containers and their volumes are named for this run (floqix-check-…),
// and go when it ends, as long as it isn't killed: what the check makes itself is
// labelled, and what setup makes is named after it. `--clean` removes what checks that
// were killed left behind, and what any check that's running has made, so run it only
// when no other check runs.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Pairing } from '../src/pairing.ts';
import { Protocol, type ProcessEvent } from '../src/protocol.ts';
import { Testing } from '../src/testing.ts';
import type { ClaudeMessage } from './ClaudeMessage.ts';
import { ContainerConnection } from './containerConnection.ts';

// The folder the image builds from: host/, beside scripts/.
const HOST_FOLDER = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const LABEL = 'floqix.check';
const NAME = `floqix-check-${randomBytes(3).toString('hex')}`;
const VOLUMES = [
  [`${NAME}-home`, '/home/claude'],
  [`${NAME}-claude`, '/home/claude/.claude'],
  [`${NAME}-workspace`, '/workspace'],
  [`${NAME}-server`, '/var/lib/host-server'],
];

// How the app starts claude (see TabClaude in the app's tabClaude.main.ts), and a
// message for it, as a line of stream-json.
const APP_ARGS = ['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--replay-user-messages'];
const MESSAGE = `${JSON.stringify({ type: 'user', message: { role: 'user', content: 'hi' } })}\n`;

// Runs docker with args, and gives what it printed, both to stdout and to stderr.
// It fails with what docker said when docker fails, unless it may (mayFail).
function docker(args: string[], { mayFail = false } = {}) {
  const result = spawnSync('docker', args, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  if (result.error) throw new Error(`Couldn't run docker: ${result.error.message}`);
  const printed = `${result.stdout}${result.stderr}`;
  if (result.status !== 0 && !mayFail) throw new Error(`docker ${args.join(' ')} failed:\n${printed.trim()}`);
  return printed;
}

// Removes the containers, volumes and images of a check: this run's (run), or every
// check's. Those the check made are labelled for it, and those host-server setup made,
// which it doesn't label, are named after it.
function clean(run?: string) {
  const filter = ['--filter', run ? `label=${LABEL}=${run}` : `label=${LABEL}`];
  const named = ['--filter', `name=${run ? `${run}-` : 'floqix-check-'}`];
  const ids = (args: string[]) => [...new Set(docker(args).split(/\s+/).filter(Boolean))];
  const containers = [...new Set(ids(['ps', '-aq', ...filter]).concat(ids(['ps', '-aq', ...named])))];
  if (containers.length > 0) docker(['rm', '-f', ...containers], { mayFail: true });
  const volumes = [...new Set(ids(['volume', 'ls', '-q', ...filter]).concat(ids(['volume', 'ls', '-q', ...named])))];
  if (volumes.length > 0) docker(['volume', 'rm', '-f', ...volumes], { mayFail: true });
  const images = ids(['images', '-q', ...filter]);
  if (images.length > 0) docker(['image', 'rm', '-f', ...images], { mayFail: true });
  return { containers: containers.length, volumes: volumes.length, images: images.length };
}

// Starts the container from the image, with its volumes, and waits for the host server.
async function startContainer() {
  const mounts = VOLUMES.flatMap(([volume, at]) => ['-v', `${volume}:${at}`]);
  docker(['run', '-d', '--name', NAME, '--label', `${LABEL}=${NAME}`, ...mounts, NAME]);
  await Testing.waitFor(() => docker(['logs', NAME]).includes('listening at /tmp/host-server.sock'), 30000);
}

// A connection to the host server in the container (see ContainerConnection), which has
// said hello, as the app does first.
async function connect() {
  const app = new ContainerConnection(NAME);
  assert.deepEqual(await app.request('hello', { protocol: Protocol.VERSION }), { protocol: Protocol.VERSION });
  return app;
}

// What a process printed, as text, and as the lines of JSON claude prints in stream-json.
function output(events: ProcessEvent[]) {
  return events.map((event) => (event.type === 'stdout' ? event.data : '')).join('');
}

// What a process printed to stderr, as text.
function errors(events: ProcessEvent[]) {
  return events.map((event) => (event.type === 'stderr' ? event.data : '')).join('');
}

function messages(events: ProcessEvent[]): ClaudeMessage[] {
  return output(events)
    .split('\n')
    .filter((line) => line.trim())
    .map((line) => {
      try {
        // Checked field by field where it's read.
        return JSON.parse(line) as ClaudeMessage;
      } catch {
        return {};
      }
    });
}

// The pages a process opened in a browser, which the app is to open.
function pages(events: ProcessEvent[]) {
  return events.flatMap((event) => (event.type === 'link' ? [event.url] : []));
}

// The app's container on a host, as host-server setup creates it from the app's command
// (see src/command-handlers/setup/setup/setup.ts), and one from before, as the docker run in CLAUDE.md creates
// it, for setup to recreate, each named after this run's. The check's own container logs
// in to them over SSH, with keys it generates, as the app does from another machine.
const SETUP_CONTAINER = `${NAME}-ssh`;
const OLD_CONTAINER = `${NAME}-old`;
const HELLO = `${JSON.stringify({ id: 1, method: 'hello', params: { protocol: Protocol.VERSION } })}\n`;

// Generates an app's key in the check's own container, at file there, and gives its
// public key, as the app generates its own (see AppKey in the app).
function generateAppKey(file: string) {
  docker(['exec', NAME, 'ssh-keygen', '-q', '-t', 'ed25519', '-N', '', '-C', 'floqix-app', '-f', file]);
  return docker(['exec', NAME, 'cat', `${file}.pub`]).trim();
}

// Runs host-server setup as the app's command does, as root with Docker's socket, for
// the app whose public key is key, creating or keeping container, with its SSH server on
// port, or on any that's free, piping it the pairing code (code), as the command does, or
// none, as an app's from before pairing doesn't. Gives how it ended and what it printed.
function setup(key: string, container: string, port = '0', code?: string) {
  const ran = spawnSync(
    'docker',
    [
      'run',
      ...(code ? ['-i'] : []),
      '--rm',
      '-u',
      'root',
      '-v',
      '/var/run/docker.sock:/var/run/docker.sock',
      '-e',
      'FLOQIX_NAME=check-host',
      '-e',
      `FLOQIX_CONTAINER=${container}`,
      '-e',
      `FLOQIX_PORT=${port}`,
      NAME,
      'setup',
      key,
    ],
    { encoding: 'utf8', input: code ? `${code}\n` : undefined },
  );
  if (ran.error) throw new Error(`Couldn't run docker: ${ran.error.message}`);
  return { status: ran.status, printed: `${ran.stdout}${ran.stderr}` };
}

// The port container's SSH server is published on.
function publishedPort(container: string) {
  return docker(['port', container, '2222/tcp']).split('\n')[0]?.split(':').pop()?.trim() ?? '';
}

// Signs in to container's SSH server from the check's own container, as user, with the
// key at file there, trusting only hostKey, as the app does, with extra options, and runs
// command, or none, with input. Gives how ssh ended and what it printed.
function ssh(
  container: string,
  hostKey: string,
  file: string,
  { user = 'floqix', extra = [], command = [], input = HELLO }: { user?: string; extra?: string[]; command?: string[]; input?: string } = {},
) {
  const ip = docker(['inspect', '-f', '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}', container]).trim();
  docker(['exec', NAME, 'sh', '-c', `echo "[${ip}]:2222 ${hostKey}" > /tmp/known_hosts`]);
  const options = ['-F', 'none', '-T', '-i', file, '-o', 'IdentitiesOnly=yes', '-o', 'BatchMode=yes', '-o', 'StrictHostKeyChecking=yes', '-o', 'UserKnownHostsFile=/tmp/known_hosts'];
  const ran = spawnSync('docker', ['exec', '-i', NAME, 'ssh', ...options, '-o', 'ConnectTimeout=10', '-p', '2222', ...extra, `${user}@${ip}`, ...command], {
    encoding: 'utf8',
    input,
    timeout: 30000,
  });
  return { status: ran.status, stdout: ran.stdout, stderr: ran.stderr };
}

// Pairs with container's SSH server from the check's own container as the app does the
// first time it reaches a host: it logs in with the key at file there, trusting the host
// key the server shows, which ssh keeps in a known_hosts file of its own, says hello and
// asks the host server to prove the code it was given for key, for a nonce of its own.
// Gives what the host server answered to pair, the host key ssh was shown, and the nonce.
function pairWith(container: string, file: string, key: string) {
  const ip = docker(['inspect', '-f', '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}', container]).trim();
  docker(['exec', NAME, 'rm', '-f', '/tmp/known_hosts_pairing']);
  const nonce = randomBytes(16).toString('hex');
  const pair = `${JSON.stringify({ id: 2, method: 'pair', params: { key, nonce } })}\n`;
  const options = ['-F', 'none', '-T', '-i', file, '-o', 'IdentitiesOnly=yes', '-o', 'BatchMode=yes', '-o', 'StrictHostKeyChecking=accept-new', '-o', 'UserKnownHostsFile=/tmp/known_hosts_pairing'];
  const ran = spawnSync('docker', ['exec', '-i', NAME, 'ssh', ...options, '-o', 'ConnectTimeout=10', '-p', '2222', `floqix@${ip}`], {
    encoding: 'utf8',
    input: `${HELLO}${pair}`,
    timeout: 30000,
  });
  const answer: unknown = JSON.parse(ran.stdout.split('\n')[1] ?? 'null');
  const shown = docker(['exec', NAME, 'cat', '/tmp/known_hosts_pairing']).trim().split(/\s+/).slice(1, 3).join(' ');
  return { answer, shown, nonce };
}

// Runs one check (run), and says how it went.
async function check(name: string, run: () => unknown) {
  const started = Date.now();
  try {
    await run();
  } catch (error) {
    console.log(`✖ ${name}`);
    throw error;
  }
  console.log(`✔ ${name} (${((Date.now() - started) / 1000).toFixed(1)}s)`);
}

async function main() {
  // The events of the process the first connection followed, which a later one gets too.
  let first: ProcessEvent[] = [];

  await check('builds the image', () => {
    const build = spawnSync('docker', ['build', '--label', `${LABEL}=${NAME}`, '-t', NAME, HOST_FOLDER], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
    if (build.error) throw new Error(`Couldn't run docker: ${build.error.message}`);
    if (build.status !== 0) throw new Error(`docker build failed:\n${`${build.stdout}${build.stderr}`.trim().split('\n').slice(-30).join('\n')}`);
  });

  await check('starts the host server as the container’s main program, as the claude user', async () => {
    for (const [volume] of VOLUMES) docker(['volume', 'create', '--label', `${LABEL}=${NAME}`, volume]);
    await startContainer();
    assert.equal(docker(['exec', NAME, 'cat', '/proc/1/cmdline']).split('\0').join(' ').trim(), 'tini -- host-server');
    assert.match(docker(['exec', NAME, 'grep', '^Uid:', '/proc/1/status']), /^Uid:\s+1000\s/);
    // A setting kept in the claude user's home folder, which the last check finds again.
    docker(['exec', NAME, 'git', 'config', '--global', 'user.name', 'Check']);
  });

  await check('has no Claude Code, which a claude it’s asked to start says', async () => {
    assert.equal(docker(['exec', NAME, 'sh', '-c', 'command -v claude || echo none']).trim(), 'none');
    const app = await connect();
    await app.request('start', { process: 'missing', args: ['--version'] });
    await app.until(Testing.ended, 10000);
    const [error] = app.events;
    assert.ok(error?.type === 'error' && error.code === 'ENOENT', JSON.stringify(app.events));
    await app.request('forget', { process: 'missing' });
    await app.close();
  });

  await check('installs Claude Code with Anthropic’s installer when the app asks', async () => {
    const app = await connect();
    await app.request('install', { process: 'installing' });
    await app.until(Testing.ended, 300000);
    const exit = Testing.exitOf(app.events);
    assert.ok(exit?.type === 'exit' && exit.code === 0, `${output(app.events)}${errors(app.events)}`);
    await app.request('forget', { process: 'installing' });
    await app.close();
  });

  await check('has Claude Code then, which says it isn’t signed in', () => {
    assert.match(docker(['exec', NAME, 'claude', '--version']), /\d+\.\d+\.\d+ \(Claude Code\)/);
    assert.equal(docker(['exec', NAME, 'id', '-un']).trim(), 'claude');
    const asked = spawnSync('docker', ['exec', NAME, 'claude', '-p', 'hi'], { encoding: 'utf8' });
    assert.equal(asked.status, 1);
    assert.match(asked.stdout, /Not logged in/);
  });

  await check('lets the claude user install a package, as root with sudo, without a password', () => {
    docker(['exec', NAME, 'sh', '-c', 'sudo -n apt-get update && sudo -n apt-get install -y tree']);
    assert.match(docker(['exec', NAME, 'tree', '--version']), /^tree v\d/);
  });

  await check('shows claude’s screen in a terminal', () => {
    const screen = docker(['exec', '-e', 'TERM=xterm-256color', NAME, 'script', '-qc', 'timeout --foreground 10 claude', '/dev/null'], { mayFail: true });
    assert.match(screen.replace(/\x1b\[[0-9;?<>=]*[a-zA-Z~]/g, '').replace(/\s+/g, ''), /WelcometoClaudeCode/);
  });

  await check('runs claude for a connection, and sends what it does', async () => {
    const app = await connect();
    assert.deepEqual(await app.request('start', { process: 'once', args: ['-p', 'hi'], cwd: '/workspace' }), { seq: 0, input: 0, running: true });
    await app.request('end', { process: 'once', input: 1 });
    await app.until(Testing.ended, 60000);
    assert.match(output(app.events), /Not logged in/);
    const exit = Testing.exitOf(app.events);
    assert.ok(exit?.type === 'exit' && exit.code === 1, JSON.stringify(exit));
    first = [...app.events];
    await app.close();
  });

  await check('sends another connection those events again', async () => {
    const again = await connect();
    await again.request('attach', { process: 'once', after: 0 });
    await again.until((events) => events.length === first.length, 10000);
    assert.deepEqual(again.events, first);
    await again.close();
  });

  await check('keeps claude running through a dropped connection, and catches the next one up', async () => {
    const dropped = await connect();
    await dropped.request('start', { process: 'chat', args: APP_ARGS, cwd: '/workspace' });
    await dropped.drop();

    const app = await connect();
    const { processes } = await app.request('list', {});
    assert.equal(processes.find((each) => each.process === 'chat')?.running, true);
    await app.request('write', { process: 'chat', input: 1, data: MESSAGE });
    // Sent again, as the app sends what it isn't sure arrived, and taken once.
    await app.request('write', { process: 'chat', input: 1, data: MESSAGE });
    await app.request('attach', { process: 'chat', after: 0 });
    await app.until((events) => messages(events).some((message) => message.type === 'result'), 60000);
    await app.request('end', { process: 'chat', input: 2 });
    await app.until(Testing.ended, 60000);
    const said = messages(app.events);
    assert.ok(said.some((message) => message.type === 'system' && message.subtype === 'init'), 'claude never started its turn');
    assert.equal(said.filter((message) => message.type === 'user' && message.message?.content === 'hi').length, 1);
    await app.close();
  });

  await check('has the app open claude’s sign-in page, and brings the browser back to claude', async () => {
    const app = await connect();
    const started = await app.request('start', { process: 'signing-in', args: ['auth', 'login'], cwd: '/workspace', links: true });
    assert.equal(started.links, true);
    await app.until((events) => pages(events).length > 0, 60000);
    const page = new URL(pages(app.events)[0]);
    assert.equal(page.protocol, 'https:');
    const callback = new URL(page.searchParams.get('redirect_uri') ?? '');
    assert.match(callback.href, /^http:\/\/localhost:\d+\/callback$/);
    // A made-up code, which claude rejects without signing anyone in, so what this checks
    // is that the callback gets to claude, and claude's response to the browser.
    callback.search = 'code=made-up&state=made-up';
    const response = await app.request('visit', { process: 'signing-in', url: callback.href });
    assert.equal(response.status, 400, JSON.stringify(response));
    await app.request('kill', { process: 'signing-in' });
    await app.until(Testing.ended, 60000);
    await app.request('forget', { process: 'signing-in' });
    await app.close();
  });

  await check('passes the host server’s tests in the container', () => {
    docker(['exec', NAME, 'sh', '-c', 'cd /opt/host-server && node --test "src/**/*.test.ts"']);
  });

  // The SSH server's host key, from the line setup printed, and two apps' keys.
  let hostKey = '';
  let keyA = '';
  let keyB = '';

  await check('sets a host up with host-server setup, as the app’s command does', () => {
    keyA = generateAppKey('/tmp/app_a');
    keyB = generateAppKey('/tmp/app_b');
    const ran = setup(keyA, SETUP_CONTAINER);
    assert.equal(ran.status, 0, ran.printed);
    const line = ran.printed.split('\n').find((each) => each.startsWith('claude@')) ?? '';
    const port = publishedPort(SETUP_CONTAINER);
    assert.match(line, new RegExp(`^claude@check-host:${port}(,\\S+:${port})? ssh-ed25519 [A-Za-z0-9+/]+=*$`), ran.printed);
    hostKey = line.split(' ').slice(1).join(' ');
    assert.equal(docker(['exec', SETUP_CONTAINER, 'cut', '-d', ' ', '-f', '1,2', '/var/lib/host-server/ssh/host_ed25519_key.pub']).trim(), hostKey);
    assert.equal(docker(['inspect', '-f', '{{.HostConfig.RestartPolicy.Name}}', SETUP_CONTAINER]).trim(), 'unless-stopped');
    assert.match(docker(['exec', SETUP_CONTAINER, 'sh', '-c', "ps -eo user=,args= | grep '[s]shd -D'"]), /^claude\s/);
    // A container created with Docker's no-new-privileges couldn't use sudo.
    assert.equal(docker(['exec', SETUP_CONTAINER, 'sudo', '-n', 'id', '-u']).trim(), '0');
  });

  await check('logs the app in over SSH with its key, to the host server alone', () => {
    const hello = ssh(SETUP_CONTAINER, hostKey, '/tmp/app_a');
    assert.equal(hello.status, 0, hello.stderr);
    assert.deepEqual(JSON.parse(hello.stdout.split('\n')[0] ?? ''), { id: 1, result: { protocol: Protocol.VERSION } });
    const command = ssh(SETUP_CONTAINER, hostKey, '/tmp/app_a', { command: ['id'], input: '' });
    assert.doesNotMatch(command.stdout, /uid=/);
    assert.match(command.stderr, /This is Floqix's container, not an SSH host/);
    // Apps from before the container had the floqix user log in as claude.
    const older = ssh(SETUP_CONTAINER, hostKey, '/tmp/app_a', { user: 'claude' });
    assert.equal(older.status, 0, older.stderr);
    const forward = ssh(SETUP_CONTAINER, hostKey, '/tmp/app_a', { extra: ['-W', 'localhost:22'], input: '' });
    assert.equal(forward.status, 255, forward.stderr);
    assert.match(ssh(SETUP_CONTAINER, hostKey, '/tmp/app_b').stderr, /Permission denied \(publickey\)/);
    assert.match(ssh(SETUP_CONTAINER, hostKey, '/tmp/app_a', { user: 'root' }).stderr, /Permission denied/);
  });

  await check('keeps the container when setup runs again, and authorizes a second app’s key', () => {
    const id = docker(['inspect', '-f', '{{.Id}}', SETUP_CONTAINER]).trim();
    for (const key of [keyA, keyB]) assert.equal(setup(key, SETUP_CONTAINER).status, 0);
    assert.equal(docker(['inspect', '-f', '{{.Id}}', SETUP_CONTAINER]).trim(), id);
    assert.equal(docker(['exec', SETUP_CONTAINER, 'grep', '-c', 'floqix-app', '/var/lib/host-server/ssh/authorized_keys']).trim(), '2');
    for (const file of ['/tmp/app_a', '/tmp/app_b']) assert.equal(ssh(SETUP_CONTAINER, hostKey, file).status, 0, file);
  });

  await check('pairs with an app whose command pipes setup a one-time pairing code, which the host proves once', () => {
    const keyC = generateAppKey('/tmp/app_c');
    const code = randomBytes(16).toString('hex');
    const ran = setup(keyC, SETUP_CONTAINER, '0', code);
    assert.equal(ran.status, 0, ran.printed);
    assert.match(ran.printed, /container is ready\. The app connects to the Floqix server in it on port \d+/);
    assert.doesNotMatch(ran.printed, /claude@/);
    const paired = pairWith(SETUP_CONTAINER, '/tmp/app_c', keyC);
    assert.equal(paired.shown, hostKey);
    assert.deepEqual(paired.answer, { id: 2, result: { proof: Pairing.proofOf(code, paired.nonce, hostKey) } });
    const again = pairWith(SETUP_CONTAINER, '/tmp/app_c', keyC);
    assert.match(JSON.stringify(again.answer), /No pairing code is kept for this key/);
  });

  await check('recreates a container from before, with its volumes and environment variables, or leaves it as it was when the port is already in use', () => {
    docker(['run', '-d', '--name', OLD_CONTAINER, '--restart', 'unless-stopped', '-e', 'CLAUDE_CODE_OAUTH_TOKEN=check-token', '-v', `${OLD_CONTAINER}-workspace:/workspace`, NAME]);
    docker(['exec', OLD_CONTAINER, 'sh', '-c', 'echo kept > /workspace/marker']);
    const old = docker(['inspect', '-f', '{{.Id}}', OLD_CONTAINER]).trim();
    const inUse = publishedPort(SETUP_CONTAINER);
    const refused = setup(keyA, OLD_CONTAINER, inUse);
    assert.equal(refused.status, 1, refused.printed);
    assert.match(refused.printed, new RegExp(`Port ${inUse} is already in use`));
    assert.equal(docker(['inspect', '-f', '{{.Id}} {{.State.Running}}', OLD_CONTAINER]).trim(), `${old} true`);
    const made = setup(keyA, OLD_CONTAINER);
    assert.equal(made.status, 0, made.printed);
    assert.notEqual(docker(['inspect', '-f', '{{.Id}}', OLD_CONTAINER]).trim(), old);
    assert.match(docker(['inspect', '-f', '{{range .Config.Env}}{{println .}}{{end}}', OLD_CONTAINER]), /^CLAUDE_CODE_OAUTH_TOKEN=check-token$/m);
    assert.equal(docker(['exec', OLD_CONTAINER, 'cat', '/workspace/marker']).trim(), 'kept');
    assert.equal(docker(['ps', '-aq', '--filter', `id=${old}`]).trim(), '');
    assert.equal(docker(['exec', OLD_CONTAINER, 'sh', '-c', 'echo "$CLAUDE_CODE_OAUTH_TOKEN"']).trim(), 'check-token');
  });

  await check('ends each claude when the container stops', async () => {
    const app = await connect();
    await app.request('start', { process: 'waiting', args: APP_ARGS, cwd: '/workspace' });
    await app.close();
    const stopping = Date.now();
    docker(['stop', NAME]);
    // docker stop kills what's still running after 10 seconds.
    assert.ok(Date.now() - stopping < 9000, `docker stop took ${Date.now() - stopping} ms`);
    const log = docker(['logs', NAME]);
    assert.match(log, /SIGTERM: ending every process/);
    assert.match(log, /waiting ended/);
  });

  await check('keeps its records, Claude’s sign-in and the home folder, with Claude Code, when the container is recreated', async () => {
    docker(['rm', NAME]);
    await startContainer();
    docker(['exec', NAME, 'test', '-f', '/home/claude/.claude/.claude.json']);
    assert.equal(docker(['exec', NAME, 'git', 'config', '--global', 'user.name']).trim(), 'Check');
    assert.match(docker(['exec', NAME, 'claude', '--version']), /\d+\.\d+\.\d+ \(Claude Code\)/);
    const app = await connect();
    const { processes } = await app.request('list', {});
    assert.deepEqual(processes.map((each) => each.process).sort(), ['chat', 'once', 'waiting']);
    assert.ok(processes.every((each) => !each.running && each.exit), JSON.stringify(processes));
    await app.close();
  });

  await check('updates Claude Code as the container starts', async () => {
    await Testing.waitFor(() => docker(['logs', NAME]).includes('claude update:'), 120000);
    assert.match(docker(['logs', NAME]), /Claude Code is up to date|Successfully updated/);
  });
}

if (process.argv.includes('--clean')) {
  const removed = clean();
  console.log(`Removed what checks left: ${removed.containers} containers, ${removed.volumes} volumes, ${removed.images} images.`);
} else {
  // Stopped from the keyboard, or by the toolbox's end, it still removes what it made.
  for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.on(signal, () => {
      clean(NAME);
      process.exit(130);
    });
  }
  console.log(`Checking the host's image as ${NAME}.`);
  try {
    await main();
    console.log('All checks passed.');
  } catch (error) {
    console.log(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  } finally {
    clean(NAME);
  }
}

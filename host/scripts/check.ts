// Builds the container's image and checks it end to end, with Docker (see "Checking a
// change" in CLAUDE.md, beside scripts/): Claude Code and the host server run in it, the
// server runs claude for a connection, keeps it running through a dropped connection and
// catches the next one up, ends each claude when the container stops, and keeps its
// records, and Claude's sign-in, when the container is made again. host-server setup sets
// a host up as the app's snippet runs it, and the app's key signs in to the container's
// SSH server, to the host server alone.
//
// The image, the containers and their volumes are named for this run (floqix-check-…),
// and go when it ends, as long as it isn't killed: what the check makes itself is
// labelled, and what setup makes is named after it. `--clean` removes what checks that
// were killed left behind, and what any check that's running has made, so run it only
// when no other check runs.
import assert from 'node:assert/strict';
import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { EventRecorder } from '../src/eventRecorder.ts';
import type { EventMessage } from '../src/interfaces/EventMessage.ts';
import type { Requests } from '../src/interfaces/Requests.ts';
import { Protocol, type Method, type ProcessEvent, type Response } from '../src/protocol.ts';
import { Testing } from '../src/testing.ts';
import type { ClaudeMessage } from './ClaudeMessage.ts';

// The folder the image builds from: host/, beside scripts/.
const HOST_FOLDER = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const LABEL = 'floqix.check';
const NAME = `floqix-check-${randomBytes(3).toString('hex')}`;
const VOLUMES = [
  [`${NAME}-claude`, '/home/claude/.claude'],
  [`${NAME}-workspace`, '/workspace'],
  [`${NAME}-server`, '/var/lib/host-server'],
];

// How the app starts claude (see launchClaude in the app's ClaudeInput.main.ts), and a
// message for it, as a line of stream-json.
const APP_ARGS = ['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--replay-user-messages'];
const MESSAGE = `${JSON.stringify({ type: 'user', message: { role: 'user', content: 'hi' } })}\n`;

// Runs docker with args, and gives what it printed, both to its output and its errors.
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

// Resolves once child has ended, as it may have already.
async function exited(child: ChildProcess) {
  if (child.exitCode === null && child.signalCode === null) await once(child, 'exit');
}

// Waits for promise, failing with message after ms.
async function within<T>(promise: Promise<T>, ms: number, message: string) {
  let timer: NodeJS.Timeout | undefined;
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(message)), ms);
  });
  try {
    return await Promise.race([promise, late]);
  } finally {
    clearTimeout(timer);
  }
}

// A connection to the host server in the container, as the app makes one through ssh: it
// says hello, sends requests and waits for their answers (request), and keeps the events
// that come (events, until). drop ends it as a network that goes does, without a word.
async function connect() {
  const child = spawn('docker', ['exec', '-i', NAME, 'host-server', 'connect']);
  const recorder = new EventRecorder();
  const answers = new Map<number, (response: Response) => void>();
  let partial = '';
  let lastId = 0;
  child.stdout.setEncoding('utf8');
  child.stdout.on('data', (chunk: string) => {
    const lines = (partial + chunk).split('\n');
    partial = lines.pop() ?? '';
    for (const line of lines) {
      if (!line.trim()) continue;
      // The host server's own messages.
      const message = JSON.parse(line) as Response | EventMessage;
      if (!('id' in message)) recorder.add([message.params]);
      else if (typeof message.id === 'number') answers.get(message.id)?.(message);
    }
  });
  // Writing after a drop fails, which the drop meant to happen.
  child.stdin.on('error', () => {});

  async function request<M extends Method>(method: M, params: Requests[M]['params']) {
    const id = ++lastId;
    const answered = new Promise<Response>((resolve) => answers.set(id, resolve));
    child.stdin.write(`${JSON.stringify({ id, method, params })}\n`);
    const response = await within(answered, 30000, `The host server didn't answer ${method}.`);
    if ('error' in response) throw new Error(`The host server turned down ${method}: ${response.error.message}`);
    // The server answers each method with that method's result (see Requests).
    return response.result as Requests[M]['result'];
  }

  assert.deepEqual(await request('hello', { protocol: Protocol.VERSION }), { protocol: Protocol.VERSION });
  return {
    ...recorder,
    request,
    async close() {
      child.stdin.end();
      await exited(child);
    },
    async drop() {
      child.kill('SIGKILL');
      await exited(child);
    },
  };
}

// What a process printed, as text, and as the lines of JSON claude prints in stream-json.
function output(events: ProcessEvent[]) {
  return events.map((event) => (event.type === 'stdout' ? event.data : '')).join('');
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

// The app's container on a host, as host-server setup makes it from the app's snippet
// (see src/setup.ts), and one made before, as the docker run in CLAUDE.md makes it, for
// setup to make again, each named after this run's. The check's own container signs in
// to them over SSH, with keys it makes, as the app does from another computer.
const SETUP_CONTAINER = `${NAME}-ssh`;
const OLD_CONTAINER = `${NAME}-old`;
const HELLO = `${JSON.stringify({ id: 1, method: 'hello', params: { protocol: Protocol.VERSION } })}\n`;

// Makes an app's key in the check's own container, at file there, and gives its public
// key, as the app makes its own (see AppKey in the app).
function makeAppKey(file: string) {
  docker(['exec', NAME, 'ssh-keygen', '-q', '-t', 'ed25519', '-N', '', '-C', 'floqix-app', '-f', file]);
  return docker(['exec', NAME, 'cat', `${file}.pub`]).trim();
}

// Runs host-server setup as the app's snippet does, as root with Docker's socket, for
// the app whose public key is key, making or keeping container, with its SSH server on
// port, or on any that's free. Gives how it ended and what it printed.
function setup(key: string, container: string, port = '0') {
  const ran = spawnSync(
    'docker',
    ['run', '--rm', '-u', 'root', '-v', '/var/run/docker.sock:/var/run/docker.sock', '-e', 'FLOQIX_NAME=check-host', '-e', `FLOQIX_CONTAINER=${container}`, '-e', `FLOQIX_PORT=${port}`, NAME, 'setup', key],
    { encoding: 'utf8' },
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
  { user = 'claude', extra = [], command = [], input = HELLO }: { user?: string; extra?: string[]; command?: string[]; input?: string } = {},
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
  });

  await check('has Claude Code, which says it isn’t signed in', () => {
    assert.match(docker(['exec', NAME, 'claude', '--version']), /\d+\.\d+\.\d+ \(Claude Code\)/);
    assert.equal(docker(['exec', NAME, 'id', '-un']).trim(), 'claude');
    const asked = spawnSync('docker', ['exec', NAME, 'claude', '-p', 'hi'], { encoding: 'utf8' });
    assert.equal(asked.status, 1);
    assert.match(asked.stdout, /Not logged in/);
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

  await check('passes the host server’s tests in the container', () => {
    docker(['exec', NAME, 'sh', '-c', 'cd /opt/host-server && node --test "src/**/*.test.ts"']);
  });

  // The SSH server's key, from the line setup printed, and two apps' keys.
  let hostKey = '';
  let keyA = '';
  let keyB = '';

  await check('sets a host up with host-server setup, as the app’s snippet does', () => {
    keyA = makeAppKey('/tmp/app_a');
    keyB = makeAppKey('/tmp/app_b');
    const ran = setup(keyA, SETUP_CONTAINER);
    assert.equal(ran.status, 0, ran.printed);
    const line = ran.printed.split('\n').find((each) => each.startsWith('claude@')) ?? '';
    const port = publishedPort(SETUP_CONTAINER);
    assert.match(line, new RegExp(`^claude@check-host:${port}(,\\S+:${port})? ssh-ed25519 [A-Za-z0-9+/]+=*$`), ran.printed);
    hostKey = line.split(' ').slice(1).join(' ');
    assert.equal(docker(['exec', SETUP_CONTAINER, 'cut', '-d', ' ', '-f', '1,2', '/var/lib/host-server/ssh/host_ed25519_key.pub']).trim(), hostKey);
    assert.equal(docker(['inspect', '-f', '{{.HostConfig.RestartPolicy.Name}}', SETUP_CONTAINER]).trim(), 'unless-stopped');
    assert.match(docker(['exec', SETUP_CONTAINER, 'sh', '-c', "ps -eo user=,args= | grep '[s]shd -D'"]), /^claude\s/);
  });

  await check('lets the app’s key in over SSH, to the host server alone', () => {
    const hello = ssh(SETUP_CONTAINER, hostKey, '/tmp/app_a');
    assert.equal(hello.status, 0, hello.stderr);
    assert.deepEqual(JSON.parse(hello.stdout.split('\n')[0] ?? ''), { id: 1, result: { protocol: Protocol.VERSION } });
    const command = ssh(SETUP_CONTAINER, hostKey, '/tmp/app_a', { command: ['id'], input: '' });
    assert.doesNotMatch(command.stdout, /uid=/);
    const forward = ssh(SETUP_CONTAINER, hostKey, '/tmp/app_a', { extra: ['-W', 'localhost:22'], input: '' });
    assert.equal(forward.status, 255, forward.stderr);
    assert.match(ssh(SETUP_CONTAINER, hostKey, '/tmp/app_b').stderr, /Permission denied \(publickey\)/);
    assert.match(ssh(SETUP_CONTAINER, hostKey, '/tmp/app_a', { user: 'root' }).stderr, /Permission denied/);
  });

  await check('keeps the container when setup runs again, and lets a second app’s key in', () => {
    const id = docker(['inspect', '-f', '{{.Id}}', SETUP_CONTAINER]).trim();
    for (const key of [keyA, keyB]) assert.equal(setup(key, SETUP_CONTAINER).status, 0);
    assert.equal(docker(['inspect', '-f', '{{.Id}}', SETUP_CONTAINER]).trim(), id);
    assert.equal(docker(['exec', SETUP_CONTAINER, 'grep', '-c', 'floqix-app', '/var/lib/host-server/ssh/authorized_keys']).trim(), '2');
    for (const file of ['/tmp/app_a', '/tmp/app_b']) assert.equal(ssh(SETUP_CONTAINER, hostKey, file).status, 0, file);
  });

  await check('makes a container from before again, with its volumes and settings, or leaves it be when the port is taken', () => {
    docker(['run', '-d', '--name', OLD_CONTAINER, '--restart', 'unless-stopped', '-e', 'CLAUDE_CODE_OAUTH_TOKEN=check-token', '-v', `${OLD_CONTAINER}-workspace:/workspace`, NAME]);
    docker(['exec', OLD_CONTAINER, 'sh', '-c', 'echo kept > /workspace/marker']);
    const old = docker(['inspect', '-f', '{{.Id}}', OLD_CONTAINER]).trim();
    const taken = publishedPort(SETUP_CONTAINER);
    const refused = setup(keyA, OLD_CONTAINER, taken);
    assert.equal(refused.status, 1, refused.printed);
    assert.match(refused.printed, new RegExp(`Port ${taken} is taken`));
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

  await check('keeps its records, and Claude’s sign-in, when the container is made again', async () => {
    docker(['rm', NAME]);
    await startContainer();
    docker(['exec', NAME, 'test', '-f', '/home/claude/.claude/.claude.json']);
    const app = await connect();
    const { processes } = await app.request('list', {});
    assert.deepEqual(processes.map((each) => each.process).sort(), ['chat', 'once', 'waiting']);
    assert.ok(processes.every((each) => !each.running && each.exit), JSON.stringify(processes));
    await app.close();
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

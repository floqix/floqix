// Builds the container's image and checks it end to end, with Docker (see "Checking a
// change" in CLAUDE.md, beside scripts/): Claude Code and the host server run in it, the
// server runs claude for a connection, keeps it running through a dropped connection and
// catches the next one up, ends each claude when the container stops, and keeps its
// records, and Claude's sign-in, when the container is made again.
//
// The image, the container and its volumes are named for this run (agentic-ide-check-…)
// and labelled, and go when it ends, as long as it isn't killed. `--clean` removes what
// checks that were killed left behind, and what any check that's running has made, so
// run it only when no other check runs.
import assert from 'node:assert/strict';
import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROTOCOL, type EventMessage, type Method, type ProcessEvent, type Requests, type Response } from '../src/protocol.ts';
import { ended, eventStore, exitOf, waitFor } from '../src/testing.ts';

// The folder the image builds from: host/, beside scripts/.
const HOST = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const LABEL = 'agentic-ide.check';
const NAME = `agentic-ide-check-${randomBytes(3).toString('hex')}`;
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

// Removes the containers, volumes and images labelled for a check: this run's (run), or
// every check's.
function clean(run?: string) {
  const filter = ['--filter', run ? `label=${LABEL}=${run}` : `label=${LABEL}`];
  const ids = (args: string[]) => [...new Set(docker(args).split(/\s+/).filter(Boolean))];
  const containers = ids(['ps', '-aq', ...filter]);
  if (containers.length > 0) docker(['rm', '-f', ...containers], { mayFail: true });
  const volumes = ids(['volume', 'ls', '-q', ...filter]);
  if (volumes.length > 0) docker(['volume', 'rm', '-f', ...volumes], { mayFail: true });
  const images = ids(['images', '-q', ...filter]);
  if (images.length > 0) docker(['image', 'rm', '-f', ...images], { mayFail: true });
  return { containers: containers.length, volumes: volumes.length, images: images.length };
}

// Starts the container from the image, with its volumes, and waits for the host server.
async function startContainer() {
  const mounts = VOLUMES.flatMap(([volume, at]) => ['-v', `${volume}:${at}`]);
  docker(['run', '-d', '--name', NAME, '--label', `${LABEL}=${NAME}`, ...mounts, NAME]);
  await waitFor(() => docker(['logs', NAME]).includes('listening at /tmp/host-server.sock'), 30000);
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
  const store = eventStore();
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
      if (!('id' in message)) store.add([message.params]);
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
    // The server answers each method with that method's result (see protocol.ts).
    return response.result as Requests[M]['result'];
  }

  assert.deepEqual(await request('hello', { protocol: PROTOCOL }), { protocol: PROTOCOL });
  return {
    ...store,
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

interface ClaudeMessage {
  type?: string;
  subtype?: string;
  message?: { content?: unknown };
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
    const build = spawnSync('docker', ['build', '--label', `${LABEL}=${NAME}`, '-t', NAME, HOST], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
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
    await app.until(ended, 60000);
    assert.match(output(app.events), /Not logged in/);
    const exit = exitOf(app.events);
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
    await app.until(ended, 60000);
    const said = messages(app.events);
    assert.ok(said.some((message) => message.type === 'system' && message.subtype === 'init'), 'claude never started its turn');
    assert.equal(said.filter((message) => message.type === 'user' && message.message?.content === 'hi').length, 1);
    await app.close();
  });

  await check('passes the host server’s tests in the container', () => {
    docker(['exec', NAME, 'sh', '-c', 'cd /opt/host-server && node --test "src/**/*.test.ts"']);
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

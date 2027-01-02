import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { MessageReceivedEvent } from '../../bus-events/messageReceivedEvent.ts';
import { ProcessEventLostEvent } from '../../bus-events/processEventLostEvent.ts';
import { SessionStateChangedEvent } from '../../bus-events/sessionStateChangedEvent.ts';
import { MockClaudeCli } from '../claude-cli/mock-claude-cli/mockClaudeCli.ts';
import { MockClaudeInstaller } from '../claude-installer/mock-claude-installer/mockClaudeInstaller.ts';
import { CopiesFolder } from '../copies-folder/copiesFolder.ts';
import { CopyHash } from '../../copy-hash/copyHash.ts';
import { FloqixFolder } from '../../floqix-folder/floqixFolder.ts';
import { EventLog } from './event-log/eventLog.ts';
import { RecordingEventBus } from './recordingEventBus.ts';
import { RecordingListener } from '../../test-helpers/recordingListener.ts';
import type { ProcessesOptions } from './interfaces/ProcessesOptions.ts';
import { Processes } from './processes.ts';
import { Protocol } from '../../protocol/protocol.ts';
import { Refusal } from '../../refusal/refusal.ts';
import { TempFolder } from '../../test-helpers/tempFolder.ts';
import { Wait } from '../../test-helpers/wait.ts';
import { ThrownError } from '../../test-helpers/thrownError.ts';

// Processes that run the mock claude, and the mock of its installer, kept in a folder of
// their own (dataDir). Those still running when the test t ends are ended then.
function mockClaudeProcesses(t: TestContext, options: Partial<ProcessesOptions> = {}) {
  const dataDir = options.dataDir ?? TempFolder.make();
  const processes = new Processes({ dataDir, claude: new MockClaudeCli(), claudeInstaller: new MockClaudeInstaller(), ...options });
  t.after(() => processes.shutdown(2000));
  return { dataDir, processes };
}

// Sends what the processes are to reject, and ignores the error, which a test of its own
// checks, for a test of what comes after it.
function ignoringRejection(send: () => unknown) {
  try {
    send();
  } catch {
    // Rejected, as it's to be.
  }
}

// The process 'first', which runs the mock claude with the app's arguments in a
// folder of its own (cwd), followed by listener. It has been written 'hello', and then the
// end of its input.
function firstProcess(t: TestContext) {
  const { processes } = mockClaudeProcesses(t);
  const cwd = TempFolder.make();
  const listener = new RecordingListener();
  processes.start('first', ['-p', '--verbose'], cwd, listener);
  processes.write('first', 1, 'hello\n');
  processes.end('first', 2);
  return { processes, cwd, listener };
}

// The process 'chat', which away follows until it has echoed its first input, having had
// seen events by then, and then leaves, while the process goes on to take a second input
// and the end of its input. watcher follows it meanwhile, from its start to its end.
// Resolves once it has ended.
async function awayWhileItGoesOn(processes: Processes) {
  const away = new RecordingListener();
  processes.start('chat', [], TempFolder.make(), away);
  processes.write('chat', 1, 'one\n');
  await away.untilPrinted(2);
  const seen = away.events.length;

  // Gone, as the app is when its connection drops, while the process goes on.
  processes.detach('chat', away);
  processes.write('chat', 2, 'two\n');
  processes.end('chat', 3);
  const watcher = new RecordingListener();
  processes.attach('chat', 0, watcher).follow();
  await watcher.untilEnded();
  return { away, seen, watcher };
}

// The process 'typing', followed by listener.
function typing(t: TestContext) {
  const { processes } = mockClaudeProcesses(t);
  const listener = new RecordingListener();
  processes.start('typing', [], TempFolder.make(), listener);
  return { processes, listener };
}

// The process 'typing', which has been written 'a' and 'b', its inputs 1 and 2, and then
// the end of its input, as input 3.
function typed(t: TestContext) {
  const { processes, listener } = typing(t);
  processes.write('typing', 1, 'a\n');
  processes.write('typing', 2, 'b\n');
  processes.end('typing', 3);
  return { processes, listener };
}

// The process 'exiting', followed by the listener this gives, which is to write to its
// errors and then exit with code 3 (see mockClaudeProgram.ts).
function exiting(t: TestContext) {
  const { processes } = mockClaudeProcesses(t);
  const listener = new RecordingListener();
  processes.start('exiting', [], TempFolder.make(), listener);
  processes.write('exiting', 1, 'stderr something broke\n');
  processes.write('exiting', 2, 'exit 3\n');
  return listener;
}

// The process 'killed', followed by listener, which is to be killed.
function toKill(t: TestContext) {
  const { processes } = mockClaudeProcesses(t);
  const listener = new RecordingListener();
  processes.start('killed', [], TempFolder.make(), listener);
  return { processes, listener };
}

// A server's data folder (dataDir) as a server left it when it was killed, as when the
// container is: with the record of a process that's to end, finished, which started in
// the folder finishedCwd and is followed by listener; the record of one that was running
// when it was killed, lost, in the folder cwd; and a file that isn't a process's.
function killedServersData(t: TestContext) {
  const dataDir = TempFolder.make();
  const { processes } = mockClaudeProcesses(t, { dataDir });
  const listener = new RecordingListener();
  const finishedCwd = TempFolder.make();
  processes.start('finished', [], finishedCwd, listener);
  processes.end('finished', 1);
  // A process that was running when the server was killed: its record has no end.
  const cwd = TempFolder.make();
  fs.writeFileSync(path.join(dataDir, 'lost.json'), JSON.stringify({ args: ['-p'], cwd, startedAt: '2026-12-01T10:00:00.000Z' }));
  const half = JSON.stringify({ method: 'event', params: { process: 'lost', seq: 1, type: 'stdout', data: 'hi\n' } });
  fs.writeFileSync(path.join(dataDir, 'lost.jsonl'), `${half}\n`);
  fs.writeFileSync(path.join(dataDir, 'notes.json'), 'not a process');
  return { dataDir, cwd, finishedCwd, listener };
}

// The processes in dataDir, as a server that starts there finds them.
function restartedIn(dataDir: string) {
  return new Processes({ dataDir, claude: new MockClaudeCli() });
}

// What claude has in its environment for a browser and for its process's name, when it's
// started as the process 'signing-in', whose links the app opens, or doesn't (links), and
// its browser is the program at /the/browser.
async function browserOf(t: TestContext, { links }: { links: boolean }) {
  const { processes } = mockClaudeProcesses(t, { browser: '/the/browser' });
  const listener = new RecordingListener();
  processes.start('signing-in', [], TempFolder.make(), listener, { links });
  processes.write('signing-in', 1, 'env BROWSER\nenv HOST_SERVER_PROCESS\n');
  processes.end('signing-in', 2);
  await listener.untilEnded();
  // After the line that says how it was started, and before its bye (see mockClaudeProgram.ts).
  return listener.printed().slice(1, -1);
}

// The files of a plugin with one skill, the text of each by its path in the plugin's folder.
const PLUGIN = {
  '.claude-plugin/plugin.json': '{ "name": "check" }',
  'skills/hello/SKILL.md': 'Say hi.',
};

// The text of each file in folder, by its path there, with slashes, as PLUGIN has them.
function filesIn(folder: string) {
  const files = fs.readdirSync(folder, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile());
  return Object.fromEntries(
    files.map((entry) => {
      const file = path.join(entry.parentPath, entry.name);
      return [path.relative(folder, file).split(path.sep).join('/'), fs.readFileSync(file, 'utf8')];
    }),
  );
}

// The copies of a plugin and an MCP server in the .floqix folder of a project, for claude to load.
async function copiesInProject() {
  const [folder, app] = [TempFolder.make(), 'this-app'];
  const files = [{ path: 'README.md', data: '', executable: false }];
  await new FloqixFolder(folder, app).write({ skills: [], plugins: [{ name: 'lint@acme', files }], mcpServers: [{ name: 'notes', config: { command: 'notes' } }] });
  return { folder, app, projectId: 1, skills: [], plugins: ['lint@acme'], mcpServers: ['notes'] };
}

// A skill that whoever runs the tests has no personal one by the name of (see OwnCustomizations), an MCP
// server they have none of either, and a plugin.
const SKILL = 'made-for-a-test-of-floqix';
const SERVER = { name: 'made-for-a-test-of-floqix', config: { command: 'notes', env: { TOKEN: 'secret' } } };
const LINT = 'lint@acme';

// Those, for a claude to load in a project in a folder of its own, and the copies that the host has of
// the skill and the plugin.
async function customizationsOnHost() {
  const copies = new CopiesFolder(TempFolder.make());
  const files = [{ path: 'SKILL.md', data: '', executable: false }];
  for (const name of [SKILL, LINT]) await copies.write({ name, files });
  const version = (name: string) => ({ name, hash: CopyHash.ofFiles(files) });
  return { copies, customizations: { folder: TempFolder.make(), skills: [version(SKILL)], plugins: [version(LINT)], mcpServers: [SERVER] } };
}

// The process 'done', which has a plugin and an MCP server of its project's, followed by
// listener, which the app has tried to forget while it runs, which is rejected (see "won’t forget
// a process that runs"), and then has ended the input of.
async function toForget(t: TestContext) {
  const { dataDir, processes } = mockClaudeProcesses(t);
  const listener = new RecordingListener();
  processes.start('done', [], TempFolder.make(), listener, { plugin: PLUGIN, copies: await copiesInProject() });
  ignoringRejection(() => processes.forget('done'));
  processes.end('done', 1);
  return { dataDir, processes, listener };
}

test('answers a start with where the new process has got to', (t) => {
  // Given
  const { processes } = mockClaudeProcesses(t);

  // When
  const state = processes.start('first', ['-p', '--verbose'], TempFolder.make(), new RecordingListener());

  // Then
  assert.deepEqual(state, { seq: 0, input: 0, running: true });
});

test('runs claude with the app’s arguments in its folder', async (t) => {
  // Given
  const { cwd, listener } = firstProcess(t);

  // When
  await listener.untilEnded();
  const started = MockClaudeCli.readStart(listener.printed());
  const how = { args: started.args, cwd: fs.realpathSync(started.cwd) };

  // Then
  const expected = { args: ['-p', '--verbose'], cwd: fs.realpathSync(cwd) };
  assert.deepEqual(how, expected);
});

test('writes the app’s input to claude, and then ends it', async (t) => {
  // Given
  const { listener } = firstProcess(t);

  // When
  await listener.untilEnded();
  // After the line that says how it was started.
  const [, ...rest] = listener.printed();

  // Then
  assert.deepEqual(rest, [{ echo: 'hello' }, { bye: true }]);
});

test('numbers what claude does, from 1', async (t) => {
  // Given
  const { listener } = firstProcess(t);

  // When
  await listener.untilEnded();
  const numbers = listener.events.map((event) => event.seq);

  // Then
  const expected = listener.events.map((_, index) => index + 1);
  assert.deepEqual(numbers, expected);
});

test('records how claude ended as its last event', async (t) => {
  // Given
  const { listener } = firstProcess(t);

  // When
  await listener.untilEnded();
  const exit = listener.exitEvent();

  // Then
  const expected = { process: 'first', seq: listener.events.length, type: 'exit', code: 0, signal: null };
  assert.deepEqual(exit, expected);
});

test('lists a process with how it was started, where it has got to and how it ended', async (t) => {
  // Given
  const { processes, cwd, listener } = firstProcess(t);

  // When
  await listener.untilEnded();
  const [info] = processes.list();

  // Then
  const expected = { process: 'first', args: ['-p', '--verbose'], cwd, startedAt: info.startedAt, running: false, input: 2, seq: listener.events.length, exit: { code: 0 } };
  assert.deepEqual(info, expected);
});

test('starts claude without NODE_OPTIONS, which is for the server', async (t) => {
  // Given
  const before = process.env.NODE_OPTIONS;
  process.env.NODE_OPTIONS = '--no-warnings';
  t.after(() => {
    if (before === undefined) delete process.env.NODE_OPTIONS;
    else process.env.NODE_OPTIONS = before;
  });
  const { processes } = mockClaudeProcesses(t);
  const listener = new RecordingListener();

  // When
  processes.start('plain', [], TempFolder.make(), listener);
  processes.end('plain', 1);
  await listener.untilEnded();

  // Then
  const { nodeOptions } = MockClaudeCli.readStart(listener.printed());
  assert.equal(nodeOptions, null);
});

test('gives claude a browser when the app opens its links, with its process’s name for it', async (t) => {
  // Given
  const links = true;

  // When
  const given = await browserOf(t, { links });

  // Then
  assert.deepEqual(given, [{ env: '/the/browser' }, { env: 'signing-in' }]);
});

test('gives claude no browser when the app doesn’t open its links', async (t) => {
  // Given
  // The machine the tests run on may name a browser of its own.
  const before = process.env.BROWSER;
  delete process.env.BROWSER;
  t.after(() => {
    if (before !== undefined) process.env.BROWSER = before;
  });

  // When
  const given = await browserOf(t, { links: false });

  // Then
  assert.deepEqual(given, [{ env: null }, { env: null }]);
});

test('asks claude to say its session’s state, one that the app gives too', async (t) => {
  // Given
  const { processes } = mockClaudeProcesses(t);
  const listeners = { own: new RecordingListener(), given: new RecordingListener() };
  // As on the local machine, where the app says which claude to run and its whole environment,
  // here Node with a script.
  const claude = { program: process.execPath, env: Object.fromEntries(Object.entries(process.env).map(([name, value]) => [name, String(value)])) };
  const script = 'console.log(JSON.stringify({ env: process.env.CLAUDE_CODE_EMIT_SESSION_STATE_EVENTS ?? null }))';

  // When
  processes.start('own', [], TempFolder.make(), listeners.own);
  processes.write('own', 1, 'env CLAUDE_CODE_EMIT_SESSION_STATE_EVENTS\n');
  processes.end('own', 2);
  processes.start('given', ['-e', script], TempFolder.make(), listeners.given, { claude });
  await Promise.all([listeners.own.untilEnded(), listeners.given.untilEnded()]);
  // The mock claude prints how it was started first, and its bye last (see mockClaudeProgram.ts).
  const asked = [listeners.own.printed()[1], listeners.given.printed()[0]];

  // Then
  assert.deepEqual(asked, [{ env: '1' }, { env: '1' }]);
});

test('publishes the states of the session claude works in, until it exits', async (t) => {
  // Given
  const eventBus = new RecordingEventBus();
  const { processes } = mockClaudeProcesses(t, { eventBus });
  const listener = new RecordingListener();
  processes.start('chat', [], TempFolder.make(), listener);

  // When
  processes.write('chat', 1, 'state running\nstate idle\n');
  processes.end('chat', 2);
  await listener.untilEnded();
  const published = eventBus.events.map((event) => event instanceof SessionStateChangedEvent && [event.process, event.state]);

  // Then
  assert.deepEqual(published, [['chat', 'running'], ['chat', 'idle'], ['chat', 'exited']]);
});

test('publishes nothing for Claude Code’s installer', async (t) => {
  // Given
  const eventBus = new RecordingEventBus();
  const { processes } = mockClaudeProcesses(t, { eventBus });
  const listener = new RecordingListener();

  // When
  processes.install('installing', listener);
  await listener.untilEnded();

  // Then
  assert.deepEqual(eventBus.events, []);
});

test('starts claude with the plugin the app gives, from a folder of the process’s own', async (t) => {
  // Given
  const { dataDir, processes } = mockClaudeProcesses(t);
  const listener = new RecordingListener();

  // When
  processes.start('chat', ['-p'], TempFolder.make(), listener, { plugin: PLUGIN });
  await listener.untilPrinted(1);

  // Then
  const { args } = MockClaudeCli.readStart(listener.printed());
  assert.deepEqual(args, ['-p', '--plugin-dir', path.join(dataDir, 'chat.plugin')]);
});

test('keeps each file of the plugin where the app says it is', (t) => {
  // Given
  const { dataDir, processes } = mockClaudeProcesses(t);

  // When
  processes.start('chat', [], TempFolder.make(), new RecordingListener(), { plugin: PLUGIN });

  // Then
  assert.deepEqual(filesIn(path.join(dataDir, 'chat.plugin')), PLUGIN);
});

test('starts claude with your skills, plugins and MCP servers, before the app’s own arguments', async (t) => {
  // Given
  const { copies, customizations } = await customizationsOnHost();
  const { dataDir, processes } = mockClaudeProcesses(t, { copies });
  const listener = new RecordingListener();

  // When
  processes.start('chat', ['--mcp-config', 'the app’s'], customizations.folder, listener, { customizations });
  await listener.untilPrinted(1);

  // Then
  const { args } = MockClaudeCli.readStart(listener.printed());
  const expected = [...copies.argsToLoad(customizations.skills, customizations.plugins), '--mcp-config', path.join(dataDir, 'chat.mcp'), '--mcp-config', 'the app’s'];
  assert.deepEqual(args, expected);
});

test('gives claude the config of your MCP servers in a file of its own', async (t) => {
  // Given
  const { copies, customizations } = await customizationsOnHost();
  const { dataDir, processes } = mockClaudeProcesses(t, { copies });

  // When
  processes.start('chat', [], customizations.folder, new RecordingListener(), { customizations });

  // Then
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dataDir, 'chat.mcp'), 'utf8')), { mcpServers: { [SERVER.name]: SERVER.config } });
});

test('only the user can read that file, whoever could read the one there before', { skip: process.platform === 'win32' && 'Windows has no such modes' }, async (t) => {
  // Given
  const { copies, customizations } = await customizationsOnHost();
  const { dataDir, processes } = mockClaudeProcesses(t, { copies });
  const file = path.join(dataDir, 'chat.mcp');
  fs.writeFileSync(file, '{}', { mode: 0o644 });

  // When
  processes.start('chat', [], customizations.folder, new RecordingListener(), { customizations });

  // Then
  assert.equal(fs.statSync(file).mode & 0o777, 0o600);
});

test('leaves out your skill and your MCP server where the project has one by that name', async (t) => {
  // Given
  const { copies, customizations } = await customizationsOnHost();
  const { processes } = mockClaudeProcesses(t, { copies });
  const { folder, plugins } = customizations;
  fs.mkdirSync(path.join(folder, '.claude', 'skills', SKILL), { recursive: true });
  fs.writeFileSync(path.join(folder, '.claude', 'skills', SKILL, 'SKILL.md'), 'The project’s own');
  fs.writeFileSync(path.join(folder, '.mcp.json'), JSON.stringify({ mcpServers: { [SERVER.name]: { command: 'the-projects-own' } } }));
  const listener = new RecordingListener();

  // When
  processes.start('chat', ['-p'], folder, listener, { customizations });
  await listener.untilPrinted(1);

  // Then
  assert.deepEqual(MockClaudeCli.readStart(listener.printed()).args, [...copies.argsToLoad([], plugins), '-p']);
});

test('starts claude without your skills, plugins and MCP servers when it can’t load them', async (t) => {
  // Given
  const { copies, customizations } = await customizationsOnHost();
  const { processes } = mockClaudeProcesses(t, { copies });
  t.mock.method(copies, 'argsToLoad', () => {
    throw new Error('ENOSPC: no space left on device');
  });
  const listener = new RecordingListener();

  // When
  processes.start('chat', ['-p'], customizations.folder, listener, { customizations });
  await listener.untilPrinted(1);

  // Then
  assert.deepEqual(MockClaudeCli.readStart(listener.printed()).args, ['-p']);
});

test('starts claude with the copies the app names, before the app’s own arguments', async (t) => {
  // Given
  const { dataDir, processes } = mockClaudeProcesses(t);
  const copies = await copiesInProject();
  const listener = new RecordingListener();

  // When
  processes.start('chat', ['--mcp-config', 'the app’s'], copies.folder, listener, { copies });
  await listener.untilPrinted(1);

  // Then
  const { args } = MockClaudeCli.readStart(listener.printed());
  const plugin = path.join(copies.folder, '.floqix', 'plugins', 'lint@acme');
  assert.deepEqual(args, ['--plugin-dir', plugin, '--mcp-config', path.join(dataDir, 'chat.mcp'), '--mcp-config', 'the app’s']);
});

test('starts claude without the copies when it can’t load them', async (t) => {
  // Given
  const { processes } = mockClaudeProcesses(t);
  const folder = TempFolder.make();
  fs.symlinkSync(TempFolder.make(), path.join(folder, '.floqix'), 'junction');
  const listener = new RecordingListener();

  // When
  processes.start('chat', ['-p'], folder, listener, { copies: { folder, app: 'this-app', projectId: 1, skills: ['deploy'], plugins: [], mcpServers: [] } });
  await listener.untilPrinted(1);

  // Then
  const { args } = MockClaudeCli.readStart(listener.printed());
  assert.deepEqual(args, ['-p']);
});

test('knows which plugins of a project a claude that runs was started with', async (t) => {
  // Given
  const { processes } = mockClaudeProcesses(t);
  const copies = await copiesInProject();
  const [ending, elsewhere] = [new RecordingListener(), await copiesInProject()];
  processes.start('ended', [], copies.folder, ending, { copies: { ...copies, plugins: ['critic@acme'] } });
  processes.start('running', [], copies.folder, new RecordingListener(), { copies });
  processes.start('elsewhere', [], elsewhere.folder, new RecordingListener(), { copies: { ...elsewhere, plugins: ['other@acme'] } });
  processes.end('ended', 1);
  await ending.untilEnded();

  // When
  const inUse = processes.pluginsInUse(`${copies.folder}${path.sep}`);

  // Then
  assert.deepEqual(inUse, ['lint@acme']);
});

test('knows whether a claude that runs was started with copies in a project', async (t) => {
  // Given
  const { processes } = mockClaudeProcesses(t);
  const [copies, ended] = [await copiesInProject(), await copiesInProject()];
  const ending = new RecordingListener();
  processes.start('ended', [], ended.folder, ending, { copies: ended });
  processes.start('running', [], copies.folder, new RecordingListener(), { copies });
  processes.end('ended', 1);
  await ending.untilEnded();

  // When
  const uses = [copies.folder, `${copies.folder}${path.sep}`, ended.folder].map((folder) => processes.usesCopiesIn(folder));

  // Then
  assert.deepEqual(uses, [true, true, false]);
});

test('says as it starts a process that the app opens its links', (t) => {
  // Given
  const { processes } = mockClaudeProcesses(t);

  // When
  const started = processes.start('signing-in', [], TempFolder.make(), new RecordingListener(), { links: true });

  // Then
  assert.deepEqual(started, { seq: 0, input: 0, running: true, links: true });
});

test('rejects a page opened by a process that has ended', async (t) => {
  // Given
  const { processes } = mockClaudeProcesses(t);
  const listener = new RecordingListener();
  processes.start('signing-in', [], TempFolder.make(), listener, { links: true });
  processes.end('signing-in', 1);
  await listener.untilEnded();

  // When
  const open = () => processes.openLink('signing-in', 'https://example.com/sign-in');

  // Then
  assert.throws(open, new Refusal('signing-in has ended.'));
});

test('sends a listener that has detached no more events', async (t) => {
  // Given
  const { processes } = mockClaudeProcesses(t);

  // When
  const { away, seen } = await awayWhileItGoesOn(processes);

  // Then
  assert.equal(away.events.length, seen);
});

test('answers a listener that attaches again with where the process has got to', async (t) => {
  // Given
  const { processes } = mockClaudeProcesses(t);

  // When
  const { away, seen, watcher } = await awayWhileItGoesOn(processes);
  // Back, it gets just what it missed.
  const { result } = processes.attach('chat', seen, away);

  // Then
  assert.deepEqual(result, { seq: watcher.events.length, input: 3, running: false });
});

test('sends a listener the events after a number, and then each as it comes', async (t) => {
  // Given
  const { processes } = mockClaudeProcesses(t);

  // When
  const { away, seen, watcher } = await awayWhileItGoesOn(processes);
  // Back, it gets just what it missed.
  processes.attach('chat', seen, away).follow();

  // Then
  assert.deepEqual(away.events, watcher.events);
});

test('publishes that an event is lost when it can’t be kept', async (t) => {
  // Given
  const eventBus = new RecordingEventBus();
  const { processes } = mockClaudeProcesses(t, { eventBus });
  // As when the disk is full.
  t.mock.method(EventLog.prototype, 'append', () => {
    throw new Error('ENOSPC: no space left on device, write');
  });

  // When
  processes.start('chat', [], TempFolder.make(), new RecordingListener());
  // What the mock claude says first (see mockClaudeProgram.ts).
  await Wait.until(() => eventBus.events.length > 0);

  // Then
  const published = eventBus.events.map((event) => event instanceof ProcessEventLostEvent && event.process);
  assert.deepEqual(published, ['chat']);
});

test('keeps a process going while its listener is away', async (t) => {
  // Given
  const { processes } = mockClaudeProcesses(t);

  // When
  const { away, seen } = await awayWhileItGoesOn(processes);
  processes.attach('chat', seen, away).follow();
  // After the line that says how it was started.
  const [, ...rest] = away.printed();

  // Then
  assert.deepEqual(rest, [{ echo: 'one' }, { echo: 'two' }, { bye: true }]);
});

test('rejects attaching after an event the process hasn’t had', async (t) => {
  // Given
  const { processes } = mockClaudeProcesses(t);

  // When
  const { away, watcher } = await awayWhileItGoesOn(processes);
  const attach = () => processes.attach('chat', watcher.events.length + 1, away);

  // Then
  assert.throws(attach, Refusal);
});

test('rejects an input that comes before the one it follows', (t) => {
  // Given
  const { processes } = typing(t);
  processes.write('typing', 1, 'a\n');

  // When
  const write = () => processes.write('typing', 3, 'c\n');

  // Then
  assert.throws(write, /came before input 2/);
});

test('rejects an input once the app has ended the input', (t) => {
  // Given
  const { processes } = typed(t);

  // When
  const write = () => processes.write('typing', 4, 'd\n');

  // Then
  assert.throws(write, /input has ended/);
});

test('writes each input once, however often it comes, and in order', async (t) => {
  // Given
  const { processes, listener } = typing(t);

  // When
  processes.write('typing', 1, 'a\n');
  // Sent again, as the app sends what it isn't sure arrived.
  processes.write('typing', 1, 'a\n');
  // Rejected, as it comes before input 2, and so never written.
  ignoringRejection(() => processes.write('typing', 3, 'c\n'));
  processes.write('typing', 2, 'b\n');
  processes.end('typing', 3);
  processes.end('typing', 3);
  // Rejected, as the input has ended.
  ignoringRejection(() => processes.write('typing', 4, 'd\n'));
  await listener.untilEnded();
  // After the line that says how it was started.
  const [, ...rest] = listener.printed();

  // Then
  assert.deepEqual(rest, [{ echo: 'a' }, { echo: 'b' }, { bye: true }]);
});

test('rejects an input once the process has ended', async (t) => {
  // Given
  const { processes, listener } = typed(t);

  // When
  await listener.untilEnded();
  const write = () => processes.write('typing', 4, 'd\n');

  // Then
  assert.throws(write, /has ended/);
});

test('skips an input written already, even once the process has ended', async (t) => {
  // Given
  const { processes, listener } = typed(t);

  // When
  await listener.untilEnded();
  const write = () => processes.write('typing', 2, 'b\n');

  // Then
  assert.doesNotThrow(write);
});

test('publishes a message to Claude once, however often it comes', (t) => {
  // Given
  const eventBus = new RecordingEventBus();
  const { processes } = mockClaudeProcesses(t, { eventBus });
  processes.start('chat', [], TempFolder.make(), new RecordingListener());

  // When
  processes.receiveMessage('chat', 1, 'hello\n');
  // Sent again, as the app sends what it isn't sure arrived.
  processes.receiveMessage('chat', 1, 'hello\n');
  const published = eventBus.events.map((event) => event instanceof MessageReceivedEvent && [event.process, event.input, event.data]);

  // Then
  assert.deepEqual(published, [['chat', 1, 'hello\n']]);
});

test('holds back what comes after a message until the message is written', async (t) => {
  // Given
  const { processes, listener } = typing(t);
  processes.receiveMessage('typing', 1, 'hello\n');
  processes.write('typing', 2, 'stop\n');
  processes.end('typing', 3);

  // When
  processes.writeMessage(new MessageReceivedEvent('typing', 1, 'hello\n'));
  await listener.untilEnded();
  // After the line that says how it was started.
  const [, ...rest] = listener.printed();

  // Then
  assert.deepEqual(rest, [{ echo: 'hello' }, { echo: 'stop' }, { bye: true }]);
});

test('rejects a message to Claude once the process has ended', async (t) => {
  // Given
  const { processes, listener } = typed(t);

  // When
  await listener.untilEnded();
  const receive = () => processes.receiveMessage('typing', 4, 'hello\n');

  // Then
  assert.throws(receive, /has ended/);
});

test('passes on what claude writes to stderr', async (t) => {
  // Given
  const listener = exiting(t);

  // When
  await listener.untilEnded();
  const errors = listener.events.map((event) => (Protocol.isOutput(event) && event.type === 'stderr' ? event.data : '')).join('');

  // Then
  assert.equal(errors.trim(), 'something broke');
});

test('says the code a process exited with', async (t) => {
  // Given
  const listener = exiting(t);

  // When
  await listener.untilEnded();
  const exit = listener.exitEvent();

  // Then
  assert.equal(exit?.type === 'exit' && exit.code, 3);
});

// An app up to 1.8.0 names the signal only when the code is null.
test('says the signal that ended a process, with null for its exit code', async (t) => {
  // Given
  const { processes, listener } = toKill(t);

  // When
  await listener.untilPrinted(1);
  processes.kill('killed');
  await listener.untilEnded();
  const exit = listener.exitEvent();

  // Then
  const expected = { process: 'killed', seq: listener.events.length, type: 'exit', code: null, signal: 'SIGTERM' };
  assert.deepEqual(exit, expected);
});

test('rejects killing a process that has ended', async (t) => {
  // Given
  const { processes, listener } = toKill(t);

  // When
  await listener.untilPrinted(1);
  processes.kill('killed');
  await listener.untilEnded();
  const kill = () => processes.kill('killed');

  // Then
  assert.throws(kill, /has ended/);
});

test('says when claude can’t start', async (t) => {
  // Given
  const { processes } = mockClaudeProcesses(t);
  const listener = new RecordingListener();

  // When
  processes.start('missing', [], TempFolder.make(), listener, { claude: { program: 'no-such-claude-anywhere', env: {} } });
  await listener.untilEnded();

  // Then
  // The error's message is Node's own, so it's taken from the event.
  const [error] = listener.events;
  const message = Protocol.isError(error) ? error.message : undefined;
  const expected = [
    { process: 'missing', seq: 1, type: 'error', message, code: 'ENOENT' },
    { process: 'missing', seq: 2, type: 'exit', code: null, signal: null },
  ];
  assert.deepEqual(listener.events, expected);
});

test('answers an install with where the new process has got to, its input ended', (t) => {
  // Given
  const { processes } = mockClaudeProcesses(t);

  // When
  const state = processes.install('installing', new RecordingListener());

  // Then
  assert.deepEqual(state, { seq: 0, input: 1, running: true });
});

test('runs Claude Code’s installer in the home folder, with no input', async (t) => {
  // Given
  const { processes } = mockClaudeProcesses(t);
  const listener = new RecordingListener();

  // When
  processes.install('installing', listener);
  await listener.untilEnded();
  // The mock installer prints how it was run, once its input has ended (see
  // mockClaudeInstallerProgram.ts).
  const [ran] = listener.printed() as [{ cwd: string; input: string }];
  const how = { cwd: fs.realpathSync(ran.cwd), input: ran.input };

  // Then
  assert.deepEqual(how, { cwd: fs.realpathSync(os.homedir()), input: '' });
});

test('rejects a name it can’t use', (t) => {
  // Given
  const { processes } = mockClaudeProcesses(t);
  const cwd = TempFolder.make();
  const names = ['', '../up', 'a/b', '.hidden', 'x'.repeat(129)];

  // When
  const rejected = names.filter((name) => ThrownError.of(() => processes.start(name, [], cwd, new RecordingListener())) instanceof Refusal);

  // Then
  assert.deepEqual(rejected, names);
});

test('rejects a name that’s already in use', (t) => {
  // Given
  const { processes } = mockClaudeProcesses(t);
  const cwd = TempFolder.make();
  processes.start('taken', [], cwd, new RecordingListener());

  // When
  const start = () => processes.start('taken', [], cwd, new RecordingListener());

  // Then
  assert.throws(start, /already/);
});

test('rejects a folder that isn’t there', (t) => {
  // Given
  const { processes } = mockClaudeProcesses(t);
  const missing = path.join(TempFolder.make(), 'missing');

  // When
  const start = () => processes.start('nowhere', [], missing, new RecordingListener());

  // Then
  assert.throws(start, /no folder/);
});

test('rejects a folder’s path that isn’t absolute', (t) => {
  // Given
  const { processes } = mockClaudeProcesses(t);

  // When
  const start = () => processes.start('relative', [], 'workspace', new RecordingListener());

  // Then
  assert.throws(start, /no folder/);
});

test('rejects writing to a process it doesn’t know', (t) => {
  // Given
  const { processes } = mockClaudeProcesses(t);

  // When
  const write = () => processes.write('unknown', 1, 'hi\n');

  // Then
  assert.throws(write, /no process named unknown/);
});

test('knows the processes from before the server stopped, and which it lost', async (t) => {
  // Given
  const { dataDir, cwd, finishedCwd, listener } = killedServersData(t);

  // When
  await listener.untilEnded();
  const listed = restartedIn(dataDir).list();

  // Then
  const expected = [
    { process: 'lost', args: ['-p'], cwd, startedAt: '2026-12-01T10:00:00.000Z', seq: 2, input: 0, running: false, exit: { lost: true } },
    { process: 'finished', args: [], cwd: finishedCwd, startedAt: listed[1]?.startedAt, seq: listener.events.length, input: 0, running: false, exit: { code: 0 } },
  ];
  assert.deepEqual(listed, expected);
});

test('catches a listener up on a process it lost, to its end', async (t) => {
  // Given
  const { dataDir, listener } = killedServersData(t);
  const catchingUp = new RecordingListener();

  // When
  await listener.untilEnded();
  restartedIn(dataDir).attach('lost', 0, catchingUp).follow();

  // Then
  const expected = [
    { process: 'lost', seq: 1, type: 'stdout', data: 'hi\n' },
    { process: 'lost', seq: 2, type: 'exit', lost: true, code: null, signal: null },
  ];
  assert.deepEqual(catchingUp.events, expected);
});

test('rejects input to a process it lost', async (t) => {
  // Given
  const { dataDir, listener } = killedServersData(t);

  // When
  await listener.untilEnded();
  const again = restartedIn(dataDir);
  const write = () => again.write('lost', 1, 'hi\n');

  // Then
  assert.throws(write, /has ended/);
});

test('won’t forget a process that runs', (t) => {
  // Given
  const { processes } = mockClaudeProcesses(t);
  processes.start('done', [], TempFolder.make(), new RecordingListener());

  // When
  const forget = () => processes.forget('done');

  // Then
  assert.throws(forget, /still running/);
});

test('forgets a process that has ended', async (t) => {
  // Given
  const { processes, listener } = await toForget(t);

  // When
  await listener.untilEnded();
  processes.forget('done');

  // Then
  assert.deepEqual(processes.list(), []);
});

test('deletes the files of a process it forgets', async (t) => {
  // Given
  const { dataDir, processes, listener } = await toForget(t);

  // When
  await listener.untilEnded();
  processes.forget('done');

  // Then
  assert.deepEqual(fs.readdirSync(dataDir), []);
});

test('knows no process it has forgotten', async (t) => {
  // Given
  const { processes, listener } = await toForget(t);

  // When
  await listener.untilEnded();
  processes.forget('done');
  const attach = () => processes.attach('done', 0, listener);

  // Then
  assert.throws(attach, /no process named done/);
});

test('numbers the events of a process from 1 when its name is used again', async (t) => {
  // Given
  const { processes, listener } = await toForget(t);

  // When
  await listener.untilEnded();
  processes.forget('done');
  // The name can be used again, from a fresh start.
  const again = new RecordingListener();
  processes.start('done', [], TempFolder.make(), again);
  processes.end('done', 1);
  await again.untilEnded();

  // Then
  assert.equal(again.events[0].seq, 1);
});

test('ends every process as the server stops, and records that they ended with it', async (t) => {
  // Given
  const { processes } = mockClaudeProcesses(t);
  const one = new RecordingListener();
  const two = new RecordingListener();
  processes.start('one', [], TempFolder.make(), one);
  processes.start('two', [], TempFolder.make(), two);

  // When
  await one.untilPrinted(1);
  await two.untilPrinted(1);
  await processes.shutdown(5000);
  const ends = processes.list().map((info) => ({ process: info.process, running: info.running, exit: info.exit }));

  // Then
  const expected = [
    { process: 'one', running: false, exit: { signal: 'SIGTERM', lost: true } },
    { process: 'two', running: false, exit: { signal: 'SIGTERM', lost: true } },
  ];
  assert.deepEqual(ends, expected);
});

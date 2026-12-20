import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { Follower } from './follower.ts';
import type { ProcessesOptions } from './interfaces/ProcessesOptions.ts';
import { Processes } from './processes.ts';
import { Refusal } from './refusal.ts';
import { Testing } from './testing.ts';

// Processes that run the stand-in for claude, kept in a folder of their own (dataDir).
function fakeProcesses(options: Partial<ProcessesOptions> = {}) {
  const dataDir = options.dataDir ?? Testing.tempFolder();
  return { dataDir, processes: new Processes({ dataDir, command: process.execPath, commandArgs: [Testing.FAKE_CLAUDE], ...options }) };
}

test('runs claude with the app’s arguments in its folder, and numbers what it does', async () => {
  const { processes } = fakeProcesses();
  const cwd = Testing.tempFolder();
  const listener = new Follower();
  assert.deepEqual(processes.start('first', ['-p', '--verbose'], cwd, listener), { seq: 0, input: 0, running: true });
  processes.write('first', 1, 'hello\n');
  processes.end('first', 2);
  await listener.until(Testing.ended);

  // The stand-in for claude prints how it was started first (see fakeClaude.ts).
  const [started, ...rest] = Testing.printed(listener.events) as [{ args: string[]; cwd: string }, ...unknown[]];
  assert.deepEqual(started.args, ['-p', '--verbose']);
  assert.equal(fs.realpathSync(started.cwd), fs.realpathSync(cwd));
  assert.deepEqual(rest, [{ echo: 'hello' }, { bye: true }]);
  assert.deepEqual(
    listener.events.map((event) => event.seq),
    listener.events.map((_, index) => index + 1),
  );
  assert.deepEqual(Testing.exitOf(listener.events), { process: 'first', seq: listener.events.length, type: 'exit', code: 0, signal: null });
  const [info] = processes.list();
  assert.equal(info.process, 'first');
  assert.deepEqual(info.args, ['-p', '--verbose']);
  assert.equal(info.cwd, cwd);
  assert.equal(info.running, false);
  assert.equal(info.input, 2);
  assert.equal(info.seq, listener.events.length);
  assert.deepEqual(info.exit, { code: 0, signal: null });
});

test('starts claude without NODE_OPTIONS, which is for the server', async () => {
  const before = process.env.NODE_OPTIONS;
  process.env.NODE_OPTIONS = '--no-warnings';
  try {
    const { processes } = fakeProcesses();
    const listener = new Follower();
    processes.start('plain', [], Testing.tempFolder(), listener);
    processes.end('plain', 1);
    await listener.until(Testing.ended);
    // The stand-in for claude prints how it was started first (see fakeClaude.ts).
    assert.equal((Testing.printed(listener.events)[0] as { nodeOptions: string | null }).nodeOptions, null);
  } finally {
    if (before === undefined) delete process.env.NODE_OPTIONS;
    else process.env.NODE_OPTIONS = before;
  }
});

test('sends a listener the events after a number, and then each as it comes', async () => {
  const { processes } = fakeProcesses();
  const away = new Follower();
  processes.start('chat', [], Testing.tempFolder(), away);
  processes.write('chat', 1, 'one\n');
  await away.until((events) => Testing.printed(events).length === 2);
  const seen = away.events.length;

  // Gone, as the app is when its connection drops, while the process goes on.
  processes.detach('chat', away);
  processes.write('chat', 2, 'two\n');
  processes.end('chat', 3);
  const watcher = new Follower();
  const { follow } = processes.attach('chat', 0, watcher);
  follow();
  await watcher.until(Testing.ended);
  assert.equal(away.events.length, seen);

  // Back, it gets just what it missed.
  const { result, follow: catchUp } = processes.attach('chat', seen, away);
  assert.deepEqual(result, { seq: watcher.events.length, input: 3, running: false });
  catchUp();
  assert.deepEqual(away.events, watcher.events);
  assert.deepEqual(Testing.printed(away.events).slice(1), [{ echo: 'one' }, { echo: 'two' }, { bye: true }]);
  assert.throws(() => processes.attach('chat', watcher.events.length + 1, away), Refusal);
});

test('writes each input once, however often it comes, and in order', async () => {
  const { processes } = fakeProcesses();
  const listener = new Follower();
  processes.start('typing', [], Testing.tempFolder(), listener);
  processes.write('typing', 1, 'a\n');
  processes.write('typing', 1, 'a\n');
  assert.throws(() => processes.write('typing', 3, 'c\n'), /came before input 2/);
  processes.write('typing', 2, 'b\n');
  processes.end('typing', 3);
  processes.end('typing', 3);
  assert.throws(() => processes.write('typing', 4, 'd\n'), /input has ended/);
  await listener.until(Testing.ended);
  assert.deepEqual(Testing.printed(listener.events).slice(1), [{ echo: 'a' }, { echo: 'b' }, { bye: true }]);
  processes.write('typing', 2, 'b\n');
  assert.throws(() => processes.write('typing', 4, 'd\n'), /has ended/);
});

test('says how a process ended: the code it exited with, or the signal that ended it', async () => {
  const { processes } = fakeProcesses();
  const exiting = new Follower();
  processes.start('exiting', [], Testing.tempFolder(), exiting);
  processes.write('exiting', 1, 'stderr something broke\n');
  processes.write('exiting', 2, 'exit 3\n');
  await exiting.until(Testing.ended);
  const errors = exiting.events.map((event) => (event.type === 'stderr' ? event.data : '')).join('');
  assert.equal(errors.trim(), 'something broke');
  assert.equal(Testing.exitOf(exiting.events)?.type === 'exit' && Testing.exitOf(exiting.events)?.code, 3);

  const killed = new Follower();
  processes.start('killed', [], Testing.tempFolder(), killed);
  await killed.until((events) => Testing.printed(events).length === 1);
  processes.kill('killed');
  await killed.until(Testing.ended);
  const exit = Testing.exitOf(killed.events);
  assert.ok(exit?.type === 'exit' && exit.signal === 'SIGTERM', JSON.stringify(exit));
  assert.throws(() => processes.kill('killed'), /has ended/);
});

test('says when claude can’t start', async () => {
  const { processes } = fakeProcesses({ command: 'no-such-claude-anywhere', commandArgs: [] });
  const listener = new Follower();
  processes.start('missing', [], Testing.tempFolder(), listener);
  await listener.until(Testing.ended);
  assert.deepEqual(
    listener.events.map((event) => event.type),
    ['error', 'exit'],
  );
  const [error, exit] = listener.events;
  assert.ok(error.type === 'error' && error.code === 'ENOENT');
  assert.ok(exit.type === 'exit' && exit.code === null && exit.signal === null);
});

test('turns down a name it can’t use or has already, and a folder that isn’t there', () => {
  const { processes } = fakeProcesses();
  const cwd = Testing.tempFolder();
  for (const name of ['', '../up', 'a/b', '.hidden', 'x'.repeat(129)]) {
    assert.throws(() => processes.start(name, [], cwd, new Follower()), Refusal, name);
  }
  processes.start('taken', [], cwd, new Follower());
  assert.throws(() => processes.start('taken', [], cwd, new Follower()), /already/);
  assert.throws(() => processes.start('nowhere', [], path.join(cwd, 'missing'), new Follower()), /no folder/);
  assert.throws(() => processes.start('relative', [], 'workspace', new Follower()), /no folder/);
  assert.throws(() => processes.write('unknown', 1, 'hi\n'), /no process named unknown/);
  processes.kill('taken');
});

test('knows the processes from before the server stopped, and which it lost', async () => {
  const dataDir = Testing.tempFolder();
  const { processes } = fakeProcesses({ dataDir });
  const listener = new Follower();
  processes.start('finished', [], Testing.tempFolder(), listener);
  processes.end('finished', 1);
  await listener.until(Testing.ended);
  // A process that was running when the server was killed: its record has no end.
  const cwd = Testing.tempFolder();
  fs.writeFileSync(path.join(dataDir, 'cut-short.json'), JSON.stringify({ args: ['-p'], cwd, startedAt: '2026-12-01T10:00:00.000Z' }));
  const half = JSON.stringify({ method: 'event', params: { process: 'cut-short', seq: 1, type: 'stdout', data: 'hi\n' } });
  fs.writeFileSync(path.join(dataDir, 'cut-short.jsonl'), `${half}\n`);
  fs.writeFileSync(path.join(dataDir, 'notes.json'), 'not a process');

  const again = new Processes({ dataDir, command: process.execPath, commandArgs: [Testing.FAKE_CLAUDE] });
  const [cutShort, finished] = again.list();
  assert.deepEqual(cutShort, {
    process: 'cut-short',
    args: ['-p'],
    cwd,
    startedAt: '2026-12-01T10:00:00.000Z',
    seq: 2,
    input: 0,
    running: false,
    exit: { code: null, signal: null, lost: true },
  });
  assert.deepEqual(finished.exit, { code: 0, signal: null });
  assert.equal(finished.seq, listener.events.length);

  const catchingUp = new Follower();
  again.attach('cut-short', 0, catchingUp).follow();
  assert.deepEqual(catchingUp.events, [
    { process: 'cut-short', seq: 1, type: 'stdout', data: 'hi\n' },
    { process: 'cut-short', seq: 2, type: 'exit', code: null, signal: null, lost: true },
  ]);
  assert.throws(() => again.write('cut-short', 1, 'hi\n'), /has ended/);
});

test('forgets a process that has ended, but not one that runs', async () => {
  const { dataDir, processes } = fakeProcesses();
  const listener = new Follower();
  processes.start('done', [], Testing.tempFolder(), listener);
  assert.throws(() => processes.forget('done'), /still running/);
  processes.end('done', 1);
  await listener.until(Testing.ended);
  processes.forget('done');
  assert.deepEqual(processes.list(), []);
  assert.deepEqual(fs.readdirSync(dataDir), []);
  assert.throws(() => processes.attach('done', 0, listener), /no process named done/);

  // The name can be used again, from a fresh start.
  const again = new Follower();
  processes.start('done', [], Testing.tempFolder(), again);
  processes.end('done', 1);
  await again.until(Testing.ended);
  assert.equal(again.events[0].seq, 1);
});

test('ends every process as the server stops, and records how', async () => {
  const { processes } = fakeProcesses();
  const one = new Follower();
  const two = new Follower();
  processes.start('one', [], Testing.tempFolder(), one);
  processes.start('two', [], Testing.tempFolder(), two);
  await one.until((events) => Testing.printed(events).length === 1);
  await two.until((events) => Testing.printed(events).length === 1);
  await processes.shutdown(5000);
  for (const info of processes.list()) {
    assert.equal(info.running, false);
    assert.equal(info.exit?.signal, 'SIGTERM');
  }
});

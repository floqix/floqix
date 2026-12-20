// The claude processes the host server runs (see CLAUDE.md, beside src/), each started
// for the app under a name it gives, and kept running whether the app is connected or
// not. Each event of a process is numbered and kept on disk (see eventLog.ts), so the app
// can catch up on what it missed, and each input the app writes is numbered, so it's
// written once however often the app sends it. A process's files, in the server's data
// folder, are its name with .json, how it was started, and with .jsonl, its events.
import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { openLog, type EventLog } from './eventLog.ts';
import type { Exit } from './interfaces/Exit.ts';
import type { ProcessInfo } from './interfaces/ProcessInfo.ts';
import type { ProcessState } from './interfaces/ProcessState.ts';
import { Protocol, type ProcessEvent, type ProcessEventBody, type Signal } from './protocol.ts';

// Where a process's events go, such as a connection: each as text of one or more whole
// lines, each with its line break.
export interface Listener {
  send(text: string): void;
}

// A request the server turns down, with why, which the app gets as its answer's error.
export class Refusal extends Error {}

export interface ProcessesOptions {
  // The folder the processes' files are kept in, made if it isn't there.
  dataDir: string;
  // The program each process runs, claude unless a test gives another, and arguments
  // that go before the app's.
  command?: string;
  commandArgs?: string[];
  // Told what happens, for the server's log.
  log?: (message: string) => void;
}

export type Processes = ReturnType<typeof createProcesses>;

// How a process was started, as its .json file keeps it.
interface Started {
  args: string[];
  cwd: string;
  startedAt: string;
}

// A process the server knows of: one that runs (child), or one that has ended (exit).
interface Process extends Started {
  name: string;
  events: EventLog;
  child?: ChildProcessWithoutNullStreams;
  exit?: Exit;
  // The number of the last input written to it, and whether its input has ended.
  input: number;
  inputEnded: boolean;
  // Where its events go as they come.
  listeners: Set<Listener>;
  // Settles once it has ended.
  ended: Promise<void>;
  setEnded: () => void;
}

// The environment claude runs in: the server's, without NODE_OPTIONS, which is for the
// server, as Node runs it. The claude that Anthropic's package installs isn't Node, but
// reads it all the same, and given an option it doesn't know, exits at once (see the
// app's claudeCommand.main.ts).
function claudeEnvironment() {
  return Object.fromEntries(Object.entries(process.env).filter(([name]) => name.toUpperCase() !== 'NODE_OPTIONS'));
}

// How a process was started, from its .json file, or undefined when that isn't one.
function startedOf(file: string): Started | undefined {
  try {
    // Checked field by field below, as the file could be anything.
    const started = JSON.parse(fs.readFileSync(file, 'utf8')) as Partial<Started>;
    const { args, cwd, startedAt } = started;
    const fine =
      Array.isArray(args) && args.every((arg) => typeof arg === 'string') && typeof cwd === 'string' && typeof startedAt === 'string';
    return fine ? { args, cwd, startedAt } : undefined;
  } catch {
    return undefined;
  }
}

// How a process ended, from the line of its last event, or undefined when that event
// isn't its end.
function endOf(line: string): Exit | undefined {
  try {
    // The server wrote the line itself (see record).
    const { params } = JSON.parse(line) as { params: ProcessEvent };
    if (params.type !== 'exit') return undefined;
    return { code: params.code, signal: params.signal, ...(params.lost ? { lost: true } : {}) };
  } catch {
    return undefined;
  }
}

function isFolder(folder: string) {
  return path.isAbsolute(folder) && Boolean(fs.statSync(folder, { throwIfNoEntry: false })?.isDirectory());
}

// The processes, kept in the folder dataDir: those from before the server last started,
// from their files, and those started since.
export function createProcesses({ dataDir, command = 'claude', commandArgs = [], log = () => {} }: ProcessesOptions) {
  const processes = new Map<string, Process>();
  const fileOf = (name: string, extension: '.json' | '.jsonl') => path.join(dataDir, `${name}${extension}`);
  fs.mkdirSync(dataDir, { recursive: true });

  function newProcess(name: string, started: Started): Process {
    const { promise, resolve } = Promise.withResolvers<void>();
    const events = openLog(fileOf(name, '.jsonl'));
    return { name, ...started, events, input: 0, inputEnded: false, listeners: new Set(), ended: promise, setEnded: resolve };
  }

  // Records what the process did (body): numbers it, adds it to the process's file, and
  // sends it to those that follow the process. An event that can't be kept, as when the
  // disk is full, isn't sent either, so the numbers sent are always those kept.
  function record(proc: Process, body: ProcessEventBody) {
    const line = JSON.stringify({ method: 'event', params: { process: proc.name, seq: proc.events.count() + 1, ...body } });
    try {
      proc.events.append(line);
    } catch (error) {
      log(`couldn't keep an event of ${proc.name}: ${error instanceof Error ? error.message : String(error)}`);
      return;
    }
    if (body.type === 'exit') proc.exit = { code: body.code, signal: body.signal, ...(body.lost ? { lost: true } : {}) };
    for (const listener of proc.listeners) listener.send(`${line}\n`);
  }

  // The processes from before the server last started. Those that hadn't ended then
  // ended as it stopped, as the server is the container's main program: it ends them
  // itself as it stops (see shutdown), unless it's killed, and then their end is lost.
  for (const entry of fs.readdirSync(dataDir)) {
    if (!entry.endsWith('.json')) continue;
    const name = entry.slice(0, -'.json'.length);
    const started = Protocol.PROCESS_NAME.test(name) ? startedOf(path.join(dataDir, entry)) : undefined;
    if (!started) {
      log(`passed over ${entry}, which isn't a process's`);
      continue;
    }
    const proc = newProcess(name, started);
    proc.inputEnded = true;
    processes.set(name, proc);
    const last = proc.events.last();
    const exit = last === undefined ? undefined : endOf(last);
    if (exit) proc.exit = exit;
    else record(proc, { type: 'exit', code: null, signal: null, lost: true });
    proc.events.close();
    proc.setEnded();
  }

  function known(name: string) {
    const proc = processes.get(name);
    if (!proc) throw new Refusal(`There's no process named ${name}.`);
    return proc;
  }

  function stateOf(proc: Process): ProcessState {
    return { seq: proc.events.count(), input: proc.input, running: proc.child !== undefined };
  }

  // Starts claude with args in the folder cwd, as the process named name, which listener
  // follows from its first event. Turned down for a name that can't name a process, or
  // names one already, and for a folder that isn't there.
  function start(name: string, args: string[], cwd: string, listener: Listener): ProcessState {
    if (!Protocol.PROCESS_NAME.test(name)) {
      throw new Refusal(`"${name}" can't name a process: use letters, digits, dots, dashes and underscores.`);
    }
    if (processes.has(name)) throw new Refusal(`There's a process named ${name} already.`);
    if (!isFolder(cwd)) throw new Refusal(`There's no folder at ${cwd} on the host.`);
    const started = { args, cwd, startedAt: new Date().toISOString() };
    // Left by a process of the same name that was forgotten, or that the server was
    // starting as it stopped.
    fs.rmSync(fileOf(name, '.jsonl'), { force: true });
    fs.writeFileSync(fileOf(name, '.json'), JSON.stringify(started));
    const proc = newProcess(name, started);
    proc.listeners.add(listener);
    processes.set(name, proc);

    const child = spawn(command, [...commandArgs, ...args], { cwd, env: claudeEnvironment() });
    proc.child = child;
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', (data: string) => record(proc, { type: 'stdout', data }));
    child.stderr.on('data', (data: string) => record(proc, { type: 'stderr', data }));
    child.on('error', (error: NodeJS.ErrnoException) => {
      record(proc, { type: 'error', message: error.message, ...(error.code ? { code: error.code } : {}) });
    });
    // After all its output. When it couldn't start, it has no pid, and the code Node gives
    // is Node's own, for the error before it, not one claude exited with.
    child.on('close', (code, signal) => {
      record(proc, { type: 'exit', code: child.pid === undefined ? null : code, signal });
      proc.child = undefined;
      proc.events.close();
      proc.setEnded();
      log(`${name} ended, ${signal ? `by ${signal}` : `with code ${code}`}`);
    });
    // Writing to a process that has ended fails, which its exit says already.
    child.stdin.on('error', () => {});
    log(`started ${name}${child.pid === undefined ? '' : `, pid ${child.pid}`}`);
    return stateOf(proc);
  }

  // What listener gets for following the process named name from after its event
  // numbered after: where the process has got to (result), and follow, which sends the
  // events after that one and has listener get each later one as it comes. The server
  // calls follow just after sending result, in the same turn, so no event comes between.
  function attach(name: string, after: number, listener: Listener) {
    const proc = known(name);
    const seq = proc.events.count();
    if (after > seq) throw new Refusal(`${name} has had ${seq} events, not ${after}.`);
    return {
      result: stateOf(proc),
      follow() {
        const missed = proc.events.after(after);
        if (missed) listener.send(missed);
        proc.listeners.add(listener);
      },
    };
  }

  function detach(name: string, listener: Listener) {
    processes.get(name)?.listeners.delete(listener);
  }

  // Stops listener getting any process's events, as when its connection closes.
  function detachAll(listener: Listener) {
    for (const proc of processes.values()) proc.listeners.delete(listener);
  }

  // Takes the process's input numbered input, and says whether it's new, rather than one
  // written already. Turned down when the input before it hasn't come, and once the
  // process has ended or its input has.
  function takeInput(proc: Process, input: number) {
    if (input <= proc.input) return false;
    if (input > proc.input + 1) throw new Refusal(`Input ${input} to ${proc.name} came before input ${proc.input + 1}.`);
    if (!proc.child) throw new Refusal(`${proc.name} has ended.`);
    if (proc.inputEnded) throw new Refusal(`${proc.name}'s input has ended.`);
    proc.input = input;
    return true;
  }

  // Writes data to the input of the process named name, as its input numbered input.
  function write(name: string, input: number, data: string) {
    const proc = known(name);
    if (takeInput(proc, input)) proc.child?.stdin.write(data);
  }

  // Ends the input of the process named name, as its input numbered input.
  function end(name: string, input: number) {
    const proc = known(name);
    if (!takeInput(proc, input)) return;
    proc.inputEnded = true;
    proc.child?.stdin.end();
  }

  function kill(name: string, signal: Signal = 'SIGTERM') {
    const proc = known(name);
    if (!proc.child) throw new Refusal(`${name} has ended.`);
    proc.child.kill(signal);
  }

  // Every process, the one that started first first.
  function list(): ProcessInfo[] {
    return [...processes.values()]
      .sort((a, b) => a.startedAt.localeCompare(b.startedAt))
      .map((proc) => ({
        process: proc.name,
        args: proc.args,
        cwd: proc.cwd,
        startedAt: proc.startedAt,
        ...stateOf(proc),
        ...(proc.exit ? { exit: proc.exit } : {}),
      }));
  }

  // Deletes the record of the process named name, which has ended. Its .json goes first,
  // so if the server stops in between, what's left isn't taken for a process.
  function forget(name: string) {
    const proc = known(name);
    if (proc.child) throw new Refusal(`${name} is still running.`);
    processes.delete(name);
    fs.rmSync(fileOf(name, '.json'), { force: true });
    fs.rmSync(fileOf(name, '.jsonl'), { force: true });
  }

  // Ends every process, as the server stops: SIGTERM first, then SIGKILL for any still
  // running after graceMs. Each one's end is recorded as any other.
  async function shutdown(graceMs = 5000) {
    const running = [...processes.values()].filter((proc) => proc.child);
    const allEnded = Promise.all(running.map((proc) => proc.ended)).then(() => true);
    const within = (ms: number) => Promise.race([allEnded, delay(ms, false, { ref: false })]);
    for (const proc of running) proc.child?.kill('SIGTERM');
    if (await within(graceMs)) return;
    for (const proc of running) proc.child?.kill('SIGKILL');
    await within(2000);
  }

  return { start, attach, detach, detachAll, write, end, kill, list, forget, shutdown };
}

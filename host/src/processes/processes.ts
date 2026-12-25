// The claude processes the host server runs (see CLAUDE.md, beside src/), each started
// for the app under a name it gives, and kept running whether the app is connected or
// not; and Claude Code's installer, which is run in the same way where there's no claude
// yet (see install). Each event of a process gets a sequence number and is kept on disk (see
// eventLog.ts), so the app can catch up on what it missed, and each input the app writes
// has a sequence number, so it's written once however often the app sends it. A process's
// files, in the server's data folder, are its name with .json, how it was started, and
// with .jsonl, its events.
import type { ChildProcessWithoutNullStreams } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { BrowserLinks } from './browserLinks.ts';
import type { ClaudeCli } from '../claude-cli/claudeCli.ts';
import type { ClaudeInstaller } from '../claude-installer/claudeInstaller.ts';
import { EventLog } from './event-log/eventLog.ts';
import type { Exit } from '../interfaces/Exit.ts';
import type { Listener } from '../interfaces/Listener.ts';
import type { Process } from './interfaces/Process.ts';
import type { ProcessesOptions } from './interfaces/ProcessesOptions.ts';
import type { ProcessInfo } from '../interfaces/ProcessInfo.ts';
import type { ProcessState } from '../interfaces/ProcessState.ts';
import type { StartedProcess } from '../interfaces/StartedProcess.ts';
import type { StartInfo } from './interfaces/StartInfo.ts';
import { ListenerAttachment } from './listenerAttachment.ts';
import { Protocol, type ProcessEvent, type ProcessEventBody, type Signal } from '../protocol.ts';
import { RealClaudeCli } from '../claude-cli/realClaudeCli.ts';
import { RealClaudeInstaller } from '../claude-installer/realClaudeInstaller.ts';
import { Refusal } from '../refusal.ts';

export class Processes {
  private readonly processes = new Map<string, Process>();
  private readonly dataDir: string;
  private readonly claude: ClaudeCli;
  private readonly claudeInstaller: ClaudeInstaller;
  private readonly browser: string;
  private readonly log: (message: string) => void;

  // The processes, kept in the folder dataDir: those from before the server last started,
  // from their files, and those started since.
  constructor({
    dataDir,
    claude = new RealClaudeCli(),
    claudeInstaller = new RealClaudeInstaller(),
    browser = '/usr/local/bin/host-server-browser',
    log = () => {},
  }: ProcessesOptions) {
    this.dataDir = dataDir;
    this.claude = claude;
    this.claudeInstaller = claudeInstaller;
    this.browser = browser;
    this.log = log;
    fs.mkdirSync(dataDir, { recursive: true });
    this.addFromBefore();
  }

  // Adds the processes from before the server last started, from their files, each as it
  // ended (see endedBefore). A .json file that isn't a process's is skipped.
  private addFromBefore() {
    for (const entry of fs.readdirSync(this.dataDir)) {
      if (!entry.endsWith('.json')) continue;
      const name = entry.slice(0, -'.json'.length);
      const started = Protocol.PROCESS_NAME.test(name) ? Processes.startedOf(path.join(this.dataDir, entry)) : undefined;
      if (started) this.processes.set(name, this.endedBefore(name, started));
      else this.log(`skipped ${entry}, which isn't a process's`);
    }
  }

  // The process named name, started as started, from before the server last started, as it
  // ended. One that hadn't ended then ended as the server stopped, as the server is the
  // container's main program, which ends its processes itself as it stops (see shutdown),
  // unless it's killed: then the process's end is lost, which is recorded here.
  private endedBefore(name: string, started: StartInfo) {
    const proc = this.newProcess(name, started);
    proc.inputEnded = true;
    const last = proc.events.last();
    const exit = last === undefined ? undefined : Processes.endOf(last);
    if (exit) proc.exit = exit;
    else this.record(proc, { type: 'exit', code: null, signal: null, lost: true });
    proc.events.close();
    proc.ended.resolve();
    return proc;
  }

  // The environment proc's claude runs in: the server's, without NODE_OPTIONS, which is for
  // the server, as Node runs it. The claude that Anthropic's package installs isn't Node,
  // but reads it all the same, and given an option it doesn't know, exits at once (see the
  // app's claudeCommand.main.ts). When the app opens its links, it has a browser too, which
  // hands them to the server, and the process's name, for that to say whose they are.
  private environmentOf(proc: Process) {
    const servers = Object.fromEntries(Object.entries(process.env).filter(([name]) => name.toUpperCase() !== 'NODE_OPTIONS'));
    return proc.links ? { ...servers, BROWSER: this.browser, HOST_SERVER_PROCESS: proc.name } : servers;
  }

  // How a process was started, from its .json file, or undefined when that isn't one.
  private static startedOf(file: string): StartInfo | undefined {
    try {
      // Checked field by field below, as the file could be anything.
      const started = JSON.parse(fs.readFileSync(file, 'utf8')) as Partial<StartInfo>;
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
  private static endOf(line: string): Exit | undefined {
    try {
      // The server wrote the line itself (see record).
      const { params } = JSON.parse(line) as { params: ProcessEvent };
      if (params.type !== 'exit') return undefined;
      return { code: params.code, signal: params.signal, ...(params.lost ? { lost: true } : {}) };
    } catch {
      return undefined;
    }
  }

  private static isFolder(folder: string) {
    return path.isAbsolute(folder) && Boolean(fs.statSync(folder, { throwIfNoEntry: false })?.isDirectory());
  }

  private fileOf(name: string, extension: '.json' | '.jsonl') {
    return path.join(this.dataDir, `${name}${extension}`);
  }

  private newProcess(name: string, started: StartInfo): Process {
    const events = new EventLog(this.fileOf(name, '.jsonl'));
    return { name, ...started, events, input: 0, inputEnded: false, listeners: new Set(), ended: Promise.withResolvers<void>() };
  }

  // Records what the process did (body): gives it the next sequence number, adds it to
  // the process's file, and sends it to those that follow the process. An event that
  // can't be kept, as when the disk is full, isn't sent either, so the sequence numbers
  // sent are always those kept.
  private record(proc: Process, body: ProcessEventBody) {
    const line = JSON.stringify({ method: 'event', params: { process: proc.name, seq: proc.events.count() + 1, ...body } });
    try {
      proc.events.append(line);
    } catch (error) {
      this.log(`couldn't keep an event of ${proc.name}: ${error instanceof Error ? error.message : String(error)}`);
      return;
    }
    if (body.type === 'exit') proc.exit = { code: body.code, signal: body.signal, ...(body.lost ? { lost: true } : {}) };
    for (const listener of proc.listeners) listener.send(`${line}\n`);
  }

  private known(name: string) {
    const proc = this.processes.get(name);
    if (!proc) throw new Refusal(`There's no process named ${name}.`);
    return proc;
  }

  private static stateOf(proc: Process): ProcessState {
    return { seq: proc.events.count(), input: proc.input, running: proc.child !== undefined };
  }

  // Starts claude with args in the folder cwd, as the process named name, which listener
  // follows from its first event. With links, the app opens the pages it opens in a
  // browser. Refused for a name that can't name a process, or names one already, and for a
  // folder that isn't there.
  start(name: string, args: string[], cwd: string, listener: Listener, { links = false } = {}): StartedProcess {
    const proc = this.add(name, args, cwd, listener);
    if (links) proc.links = new BrowserLinks();
    this.run(proc, this.claude.start(args, cwd, this.environmentOf(proc)));
    return { ...Processes.stateOf(proc), ...(links ? { links: true } : {}) };
  }

  // Installs Claude Code for the user the server runs as, with Anthropic's own installer
  // (see RealClaudeInstaller), as the process named name, which listener follows from its
  // first event: what the installer prints, and how it ends, with code 0 once claude can
  // start. It takes no input. Refused for a name that start would refuse.
  install(name: string, listener: Listener): ProcessState {
    const proc = this.add(name, [], os.homedir(), listener);
    this.run(proc, this.claudeInstaller.start(proc.cwd, this.environmentOf(proc)));
    this.end(name, 1);
    return Processes.stateOf(proc);
  }

  // Adds the process named name, which is to run with args in the folder cwd, and which
  // listener follows from its first event. Refused as start says.
  private add(name: string, args: string[], cwd: string, listener: Listener) {
    if (!Protocol.PROCESS_NAME.test(name)) {
      throw new Refusal(`"${name}" can't name a process: use letters, digits, dots, dashes and underscores.`);
    }
    if (this.processes.has(name)) throw new Refusal(`There's a process named ${name} already.`);
    if (!Processes.isFolder(cwd)) throw new Refusal(`There's no folder at ${cwd}.`);
    const started = { args, cwd, startedAt: new Date().toISOString() };
    this.writeStarted(name, started);
    const proc = this.newProcess(name, started);
    proc.listeners.add(listener);
    this.processes.set(name, proc);
    return proc;
  }

  // Writes how the process named name was started (started) to its .json file, and
  // deletes any events in its .jsonl, which a process of the same name left, one that was
  // forgotten, or that the server was starting as it stopped.
  private writeStarted(name: string, started: StartInfo) {
    fs.rmSync(this.fileOf(name, '.jsonl'), { force: true });
    fs.writeFileSync(this.fileOf(name, '.json'), JSON.stringify(started));
  }

  // Takes child, claude or its installer, just started, as what runs for proc, and records
  // what it does as the process's events: its output, its errors, and its end.
  private run(proc: Process, child: ChildProcessWithoutNullStreams) {
    proc.child = child;
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', (data: string) => this.record(proc, { type: 'stdout', data }));
    child.stderr.on('data', (data: string) => this.record(proc, { type: 'stderr', data }));
    child.on('error', (error: NodeJS.ErrnoException) => {
      this.record(proc, { type: 'error', message: error.message, ...(error.code ? { code: error.code } : {}) });
    });
    // After all its output. When it couldn't start, it has no pid, and the code Node gives
    // is Node's own, for the error before it, not one claude exited with.
    child.on('close', (code, signal) => {
      this.record(proc, { type: 'exit', code: child.pid === undefined ? null : code, signal });
      proc.child = undefined;
      proc.events.close();
      proc.ended.resolve();
      this.log(`${proc.name} ended, ${signal ? `by ${signal}` : `with code ${code}`}`);
    });
    // Writing to a process that has ended fails, which its exit says already.
    child.stdin.on('error', () => {});
    this.log(`started ${proc.name}${child.pid === undefined ? '' : `, pid ${child.pid}`}`);
  }

  // Attaches listener to the process named name, from after its event whose sequence
  // number is after: what this gives says where the process has got to, and starts
  // listener following it (see ListenerAttachment). Rejected for an event the process
  // hasn't had yet.
  attach(name: string, after: number, listener: Listener) {
    const proc = this.known(name);
    const seq = proc.events.count();
    if (after > seq) throw new Refusal(`${name} has had ${seq} events, not ${after}.`);
    return new ListenerAttachment(proc, after, listener, Processes.stateOf(proc));
  }

  detach(name: string, listener: Listener) {
    this.processes.get(name)?.listeners.delete(listener);
  }

  // Stops listener getting any process's events, as when its connection closes.
  detachAll(listener: Listener) {
    for (const proc of this.processes.values()) proc.listeners.delete(listener);
  }

  // Takes the process's input whose sequence number is input, and says whether it's new,
  // rather than one written already. Rejected when the input before it hasn't come, and
  // once the process has ended or its input has.
  private static takeInput(proc: Process, input: number) {
    if (input <= proc.input) return false;
    if (input > proc.input + 1) throw new Refusal(`Input ${input} to ${proc.name} came before input ${proc.input + 1}.`);
    if (!proc.child) throw new Refusal(`${proc.name} has ended.`);
    if (proc.inputEnded) throw new Refusal(`${proc.name}'s input has ended.`);
    proc.input = input;
    return true;
  }

  // Writes data to the input of the process named name, with the sequence number input.
  write(name: string, input: number, data: string) {
    const proc = this.known(name);
    if (Processes.takeInput(proc, input)) proc.child?.stdin.write(data);
  }

  // Ends the input of the process named name, with the sequence number input.
  end(name: string, input: number) {
    const proc = this.known(name);
    if (!Processes.takeInput(proc, input)) return;
    proc.inputEnded = true;
    proc.child?.stdin.end();
  }

  kill(name: string, signal: Signal = 'SIGTERM') {
    const proc = this.known(name);
    if (!proc.child) throw new Refusal(`${name} has ended.`);
    proc.child.kill(signal);
  }

  // The pages the process named name opens in a browser. Refused when the app doesn't open
  // them for it.
  private linksOf(name: string) {
    const { links } = this.known(name);
    if (!links) throw new Refusal(`The app doesn't open the links of ${name}.`);
    return links;
  }

  // Has the app open the page at url, which the process named name opens in a browser.
  // Rejected once the process has ended, as its end is its last event.
  openLink(name: string, url: string) {
    const proc = this.known(name);
    this.linksOf(name).add(url);
    if (!proc.child) throw new Refusal(`${name} has ended.`);
    this.record(proc, { type: 'link', url });
  }

  // Goes to url, where a page that the process named name opened sent the browser back to,
  // and resolves with what the process answered there (see BrowserLinks).
  visit(name: string, url: string) {
    return this.linksOf(name).visit(url);
  }

  // Every process, the one that started first first.
  list(): ProcessInfo[] {
    return [...this.processes.values()]
      .sort((a, b) => a.startedAt.localeCompare(b.startedAt))
      .map((proc) => ({
        process: proc.name,
        args: proc.args,
        cwd: proc.cwd,
        startedAt: proc.startedAt,
        ...Processes.stateOf(proc),
        ...(proc.exit ? { exit: proc.exit } : {}),
      }));
  }

  // Deletes the record of the process named name, which has ended. Its .json goes first,
  // so if the server stops in between, what's left isn't taken for a process.
  forget(name: string) {
    const proc = this.known(name);
    if (proc.child) throw new Refusal(`${name} is still running.`);
    this.processes.delete(name);
    fs.rmSync(this.fileOf(name, '.json'), { force: true });
    fs.rmSync(this.fileOf(name, '.jsonl'), { force: true });
  }

  // Ends every process, as the server stops: SIGTERM first, then SIGKILL for any still
  // running after graceMs. Each one's end is recorded as any other.
  async shutdown(graceMs = 5000) {
    const running = [...this.processes.values()].filter((proc) => proc.child);
    for (const proc of running) proc.child?.kill('SIGTERM');
    if (await Processes.endWithin(running, graceMs)) return;
    for (const proc of running) proc.child?.kill('SIGKILL');
    await Processes.endWithin(running, 2000);
  }

  // Resolves with whether every one of procs has ended within ms. The wait doesn't keep
  // Node running by itself.
  private static endWithin(procs: Process[], ms: number) {
    const allEnded = Promise.all(procs.map((proc) => proc.ended.promise)).then(() => true);
    return Promise.race([allEnded, delay(ms, false, { ref: false })]);
  }
}

// The claude processes the host server runs (see CLAUDE.md, beside src/), each started
// for the app under a name it gives, and kept running whether the app is connected or
// not; and Claude Code's installer, which is run in the same way where there's no claude
// yet (see install). Each event of a process gets a sequence number and is kept on disk (see
// ProcessFiles), so the app can catch up on what it missed, and each input the app writes
// has a sequence number, so it's written once however often the app sends it. The state of the
// session that each claude works in is published on the event bus (see SessionStatePublisher),
// and so are that an event is lost, as it couldn't be kept (see ProcessEventLostEvent), and each
// message to Claude, for MessageDispatcher to have it written (see MessageReceivedEvent).
import type { ChildProcessWithoutNullStreams } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { BrowserLinks } from './browserLinks.ts';
import { MessageReceivedEvent } from '../../bus-events/messageReceivedEvent.ts';
import { ProcessEventLostEvent } from '../../bus-events/processEventLostEvent.ts';
import type { ClaudeCli } from '../claude-cli/claudeCli.ts';
import { ClaudeCliProvider } from '../claude-cli/claudeCliProvider.ts';
import type { ClaudeInstaller } from '../claude-installer/claudeInstaller.ts';
import { ClaudeInstallerProvider } from '../claude-installer/claudeInstallerProvider.ts';
import { CopiesFolder } from '../copies-folder/copiesFolder.ts';
import { EventBus } from '../../event-bus/eventBus.ts';
import { FloqixFolder } from '../../floqix-folder/floqixFolder.ts';
import { InputOrder } from './inputOrder.ts';
import type { CustomizationsToLoad } from '../../protocol/interfaces/CustomizationsToLoad.ts';
import type { Listener } from '../interfaces/Listener.ts';
import type { Process } from './interfaces/Process.ts';
import type { ProcessesOptions } from './interfaces/ProcessesOptions.ts';
import type { ProcessInfo } from '../../protocol/interfaces/ProcessInfo.ts';
import type { ProcessState } from '../../protocol/interfaces/ProcessState.ts';
import type { StartedProcess } from '../../protocol/interfaces/StartedProcess.ts';
import type { StartInfo } from './interfaces/StartInfo.ts';
import type { StartOptions } from './interfaces/StartOptions.ts';
import { ListenerAttachment } from './listenerAttachment.ts';
import { OwnCustomizations } from '../../own-customizations/ownCustomizations.ts';
import { ProcessFiles } from './processFiles.ts';
import type { ProcessEventBody } from '../../protocol/interfaces/ProcessEventBody.ts';
import { Protocol } from '../../protocol/protocol.ts';
import { Refusal } from '../../refusal/refusal.ts';
import { ServerEnvironment } from '../serverEnvironment.ts';
import { SessionStatePublisher } from './sessionStatePublisher.ts';

export class Processes {
  private readonly processes = new Map<string, Process>();
  private readonly files: ProcessFiles;
  private readonly claude: ClaudeCli;
  private readonly copies: CopiesFolder;
  private readonly claudeInstaller: ClaudeInstaller;
  private readonly browser: string;
  private readonly eventBus: EventBus;
  private readonly log: (message: string) => void;
  // Whether the server is stopping, which ends every process (see shutdown).
  private isStopping = false;

  // The processes, kept in the folder dataDir: those from before the server last started,
  // from their files, and those started since.
  constructor({
    dataDir,
    claude,
    copies = new CopiesFolder(path.join(dataDir, 'copies')),
    claudeInstaller = ClaudeInstallerProvider.get(),
    browser = '/usr/local/bin/host-server-browser',
    eventBus = new EventBus(),
    log = () => {},
  }: ProcessesOptions) {
    this.files = new ProcessFiles(dataDir);
    this.claude = claude;
    this.copies = copies;
    this.claudeInstaller = claudeInstaller;
    this.browser = browser;
    this.eventBus = eventBus;
    this.log = log;
    this.addFromBefore();
  }

  // Adds the processes from before the server last started, from their files, each as it
  // ended (see endedBefore). A .json file that isn't a process's is skipped.
  private addFromBefore() {
    for (const { entry, name, started } of this.files.fromBefore()) {
      if (started) this.processes.set(name, this.endedBefore(name, started));
      else this.log(`skipped ${entry}, which isn't a process's`);
    }
  }

  // The process named name, started as started, from before the server last started, as it
  // ended. The server ends its processes itself as it stops, and records that (see shutdown),
  // so one whose end isn't recorded ended as the server was killed, which is recorded here.
  private endedBefore(name: string, started: StartInfo) {
    const proc = this.newProcess(name, started);
    proc.inputEnded = true;
    const last = proc.events.last();
    const exit = last === undefined ? undefined : ProcessFiles.endOf(last);
    if (exit) proc.exit = exit;
    else this.record(proc, { type: 'exit', lost: true });
    proc.events.close();
    proc.ended.resolve();
    return proc;
  }

  // The environment proc's claude runs in: the server's (see ServerEnvironment). When the app
  // opens its links, it has a browser too, which hands them to the server, and the process's
  // name, for that to say whose they are. A claude that the app gave runs in the environment it
  // gave with it.
  private environmentOf(proc: Process) {
    if (proc.claude) return proc.claude.env;
    const servers = ServerEnvironment.forPrograms();
    return proc.links ? { ...servers, BROWSER: this.browser, HOST_SERVER_PROCESS: proc.name } : servers;
  }

  private static isFolder(folder: string) {
    return path.isAbsolute(folder) && Boolean(fs.statSync(folder, { throwIfNoEntry: false })?.isDirectory());
  }

  private newProcess(name: string, started: StartInfo): Process {
    const events = this.files.eventsOf(name);
    return { name, ...started, events, input: 0, inputEnded: false, inputOrder: new InputOrder(), listeners: new Set(), ended: Promise.withResolvers<void>() };
  }

  // Records what the process did (body): gives it the next sequence number, adds it to
  // the process's file, and sends it to those that follow the process. An event that
  // can't be kept, as when the disk is full, isn't sent either, so the sequence numbers
  // sent are always those kept.
  private record<Body extends ProcessEventBody>(proc: Process, body: Body) {
    const written = Protocol.isExit(body) ? ProcessFiles.withNulls(body) : body;
    const line = JSON.stringify({ method: 'event', params: { process: proc.name, seq: proc.events.count() + 1, ...written } });
    try {
      proc.events.append(line);
    } catch (error) {
      this.log(`couldn't keep an event of ${proc.name}: ${error instanceof Error ? error.message : String(error)}`);
      this.eventBus.publish(new ProcessEventLostEvent(proc.name));
      return;
    }
    if (Protocol.isExit(body)) proc.exit = ProcessFiles.exitIn(body);
    for (const listener of proc.listeners) listener.send(`${line}\n`);
  }

  private known(name: string) {
    const proc = this.processes.get(name);
    if (!proc) throw new Refusal(`There's no process named ${name}.`);
    return proc;
  }

  private static stateOf(proc: Process): ProcessState {
    const pid = proc.claude && proc.child?.pid;
    return { seq: proc.events.count(), input: proc.input, running: proc.child !== undefined, ...(pid === undefined ? {} : { pid }) };
  }

  // Starts claude with args in the folder cwd, as the process named name, which listener
  // follows from its first event. With links, the app opens the pages it opens in a
  // browser. With the files of a plugin of the app's (plugin), claude starts with that too,
  // kept in a folder of the process's own, and with customizations, with your skills, plugins and MCP
  // servers that they name. An app up to version 1.12.0 names copies in its project's .floqix folder
  // instead (copies). Either comes before args, as of two MCP servers of one name, claude takes the last,
  // and the app's own is in args. The claude is the server's own, unless another is given (claude).
  // The state of the session it works in is published on the event bus. Refused for a name that
  // can't name a process, or names one already, and for a folder that isn't there.
  start(
    name: string,
    args: string[],
    cwd: string,
    listener: Listener,
    { links = false, plugin, customizations, copies, claude }: StartOptions = {},
  ): StartedProcess {
    const proc = this.add(name, args, cwd, listener);
    if (links) proc.links = new BrowserLinks();
    if (copies) proc.copies = copies;
    if (claude) proc.claude = claude;
    const cli = claude ? ClaudeCliProvider.get(claude.program) : this.claude;
    const pluginArgs = plugin ? ['--plugin-dir', this.files.writePlugin(name, plugin)] : [];
    const yours = [...this.customizationsArgs(proc, customizations), ...this.copiesArgs(proc)];
    const child = cli.start([...yours, ...args, ...pluginArgs], cwd, { ...this.environmentOf(proc), ...SessionStatePublisher.ENVIRONMENT });
    this.run(proc, child);
    SessionStatePublisher.follow(child, name, this.eventBus);
    return { ...Processes.stateOf(proc), ...(links ? { links: true } : {}) };
  }

  // The arguments that have proc's claude load customizations, or none when they can't be loaded, as on a
  // full disk, as claude works all the same.
  private customizationsArgs(proc: Process, customizations?: CustomizationsToLoad) {
    if (!customizations) return [];
    try {
      return this.argsToLoad(proc, customizations);
    } catch (error) {
      this.log(`${proc.name} starts without your skills, plugins and MCP servers: ${error instanceof Error ? error.message : String(error)}`);
      return [];
    }
  }

  // The arguments that have proc's claude load customizations, but for a skill or an MCP server that it
  // has here by itself by that name (see OwnCustomizations). It would list that skill twice, and take your
  // MCP server in place of the one set up for this host, where yours may run a command that isn't there.
  private argsToLoad(proc: Process, { folder, skills, plugins, mcpServers }: CustomizationsToLoad) {
    const own = new OwnCustomizations(folder, this.environmentOf(proc));
    const ownServers = own.mcpServers();
    const servers = mcpServers.filter(({ name }) => !ownServers.includes(name));
    const copies = this.copies.argsToLoad(
      skills.filter(({ name }) => !own.hasSkill(name)),
      plugins,
    );
    return [...copies, ...(servers.length > 0 ? ['--mcp-config', this.files.writeMcpConfig(proc.name, servers)] : [])];
  }

  // The same for the copies in its project's .floqix folder.
  private copiesArgs(proc: Process) {
    const { name, copies } = proc;
    if (!copies) return [];
    try {
      return new FloqixFolder(copies.folder, copies.app).argsToLoad(copies.projectId, copies, this.files.mcpConfigOf(name), this.environmentOf(proc));
    } catch (error) {
      this.log(`${name} starts without the copies in ${copies.folder}: ${error instanceof Error ? error.message : String(error)}`);
      return [];
    }
  }

  // The names of the plugins in the .floqix folder of the project in folder that a claude which
  // still runs was started with.
  pluginsInUse(folder: string) {
    return this.copiesInUse(folder).flatMap(({ plugins }) => plugins);
  }

  // Whether a claude still runs that was started with copies in that folder.
  usesCopiesIn(folder: string) {
    return this.copiesInUse(folder).length > 0;
  }

  // The copies in that folder that each claude which still runs was started with.
  private copiesInUse(folder: string) {
    const running = [...this.processes.values()].flatMap(({ child, copies }) => (child && copies ? [copies] : []));
    return running.filter((copies) => path.resolve(copies.folder) === path.resolve(folder));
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
    this.files.writeStarted(name, started);
    const proc = this.newProcess(name, started);
    proc.listeners.add(listener);
    this.processes.set(name, proc);
    return proc;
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
      const exitCode = child.pid === undefined || code === null ? {} : { code };
      this.record(proc, { type: 'exit', ...exitCode, ...(signal === null ? {} : { signal }), ...(this.isStopping ? { lost: true } : {}) });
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
  // rather than one taken already. Rejected when the input before it hasn't come, and
  // once the process has ended or its input has.
  private static takeInput(proc: Process, input: number) {
    if (input <= proc.input) return false;
    if (input > proc.input + 1) throw new Refusal(`Input ${input} to ${proc.name} came before input ${proc.input + 1}.`);
    if (!proc.child) throw new Refusal(`${proc.name} has ended.`);
    if (proc.inputEnded) throw new Refusal(`${proc.name}'s input has ended.`);
    proc.input = input;
    return true;
  }

  // Writes data to the input of the process named name, with the sequence number input, after
  // every input before it.
  write(name: string, input: number, data: string) {
    const proc = this.known(name);
    if (Processes.takeInput(proc, input)) Processes.writeInTurn(proc, input, data);
  }

  // Takes a message to the claude that the process named name runs (data), with the sequence
  // number input, and publishes it on the event bus, for MessageDispatcher to have it written
  // (see writeMessage).
  receiveMessage(name: string, input: number, data: string) {
    const proc = this.known(name);
    if (Processes.takeInput(proc, input)) this.eventBus.publish(new MessageReceivedEvent(name, input, data));
  }

  // Writes a message that receiveMessage took to the claude it's for, after every input before
  // it. One whose process the app has forgotten meanwhile goes nowhere.
  writeMessage({ process, input, data }: MessageReceivedEvent) {
    const proc = this.processes.get(process);
    if (proc) Processes.writeInTurn(proc, input, data);
  }

  // Writes data to the process's input once every input before it, by its sequence number
  // (input), has been written.
  private static writeInTurn(proc: Process, input: number, data: string) {
    proc.inputOrder.inTurn(input, () => proc.child?.stdin.write(data));
  }

  // Ends the input of the process named name, with the sequence number input, after every
  // input before it.
  end(name: string, input: number) {
    const proc = this.known(name);
    if (!Processes.takeInput(proc, input)) return;
    proc.inputEnded = true;
    proc.inputOrder.inTurn(input, () => proc.child?.stdin.end());
  }

  kill(name: string, signal: NodeJS.Signals = 'SIGTERM') {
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

  // Deletes the record of the process named name, which has ended.
  forget(name: string) {
    const proc = this.known(name);
    if (proc.child) throw new Refusal(`${name} is still running.`);
    this.processes.delete(name);
    this.files.delete(name);
  }

  // Ends every process, as the server stops: SIGTERM first, then SIGKILL for any still
  // running after graceMs. Each one's end is recorded as any other, but as lost with the
  // server, for the app to say that rather than how it ended.
  async shutdown(graceMs = 5000) {
    this.isStopping = true;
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

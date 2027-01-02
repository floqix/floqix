// The files the host server keeps its processes in, in its data folder: for each, its name
// with .json, how it was started, and with .jsonl, its events (see EventLog); when it starts
// with a plugin of the app's, with .plugin, that plugin's folder; and when it starts with MCP
// servers of yours, with .mcp, their config.
import fs from 'node:fs';
import path from 'node:path';
import type { Exit } from '../../protocol/interfaces/Exit.ts';
import type { FileTexts } from '../../protocol/interfaces/FileTexts.ts';
import type { McpServerCopy } from '../../protocol/interfaces/McpServerCopy.ts';
import type { StartInfo } from './interfaces/StartInfo.ts';
import type { EventMessage } from '../../protocol/interfaces/EventMessage.ts';
import type { ExitEventBody } from '../../protocol/interfaces/ExitEventBody.ts';
import { Protocol } from '../../protocol/protocol.ts';
import { EventLog } from './event-log/eventLog.ts';

export class ProcessFiles {
  private readonly dataDir: string;

  // The files in the folder dataDir, made if it isn't there.
  constructor(dataDir: string) {
    this.dataDir = dataDir;
    fs.mkdirSync(dataDir, { recursive: true });
  }

  // Each .json file there (entry), with the process's name and how it was started, or
  // undefined for that when the file isn't a process's.
  fromBefore() {
    return fs.readdirSync(this.dataDir).filter((entry) => entry.endsWith('.json')).map((entry) => {
      const name = entry.slice(0, -'.json'.length);
      const started = Protocol.PROCESS_NAME.test(name) ? ProcessFiles.startedOf(path.join(this.dataDir, entry)) : undefined;
      return { entry, name, started };
    });
  }

  // The events of the process named name, in its .jsonl.
  eventsOf(name: string) {
    return new EventLog(this.fileOf(name, '.jsonl'));
  }

  // Writes how the process named name was started (started) to its .json file, and
  // deletes any events in its .jsonl, which a process of the same name left, one that was
  // forgotten, or that the server was starting as it stopped.
  writeStarted(name: string, started: StartInfo) {
    fs.rmSync(this.fileOf(name, '.jsonl'), { force: true });
    fs.writeFileSync(this.fileOf(name, '.json'), JSON.stringify(started));
  }

  // Writes the plugin that the process named name starts with, in place of any that a
  // process of the same name left, and gives its folder. files has the text of each of the
  // plugin's files, by its path in the folder (see RequestParams.filesIfAny).
  writePlugin(name: string, files: FileTexts) {
    const folder = this.fileOf(name, '.plugin');
    fs.rmSync(folder, { recursive: true, force: true });
    for (const [file, text] of Object.entries(files)) {
      const to = path.join(folder, ...file.split('/'));
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.writeFileSync(to, text);
    }
    return folder;
  }

  // Writes the config of the MCP servers that the process named name starts with, and gives its file,
  // which only the user can read, as it can hold a token.
  writeMcpConfig(name: string, servers: McpServerCopy[]) {
    const file = this.mcpConfigOf(name);
    // A file that's there already would keep the mode it has.
    fs.rmSync(file, { force: true });
    const mcpServers = Object.fromEntries(servers.map((server) => [server.name, server.config]));
    fs.writeFileSync(file, JSON.stringify({ mcpServers }), { mode: 0o600 });
    return file;
  }

  // Where that file goes, or the one with the config that FloqixFolder.argsToLoad writes.
  mcpConfigOf(name: string) {
    return this.fileOf(name, '.mcp');
  }

  // Deletes the files of the process named name. Its .json goes first, so if the server
  // stops in between, what's left isn't taken for a process.
  delete(name: string) {
    fs.rmSync(this.fileOf(name, '.json'), { force: true });
    fs.rmSync(this.fileOf(name, '.jsonl'), { force: true });
    fs.rmSync(this.fileOf(name, '.plugin'), { recursive: true, force: true });
    fs.rmSync(this.mcpConfigOf(name), { force: true });
  }

  // How a process ended, from the line of its last event, or undefined when that event
  // isn't its end.
  static endOf(line: string) {
    try {
      // The server wrote the line itself (see Processes.record).
      const { params } = JSON.parse(line) as EventMessage;
      return Protocol.isExit(params) ? ProcessFiles.exitIn(params) : undefined;
    } catch {
      return undefined;
    }
  }

  // How a process ended, as its exit event says (see Exit), without the null that stands for the
  // code or the signal it doesn't have (see withNulls).
  static exitIn({ code, signal, lost }: ExitEventBody): Exit {
    return { ...(typeof code === 'number' ? { code } : {}), ...(typeof signal === 'string' ? { signal } : {}), ...(lost ? { lost } : {}) };
  }

  // The exit event (exit) as it's kept and sent: with null for the code or the signal it doesn't
  // have. An app up to 1.8.0 takes any code but null for the one claude exited with, so with the
  // null left out, it says that claude exited with code undefined, rather than name the signal.
  static withNulls(exit: ExitEventBody) {
    return { ...exit, code: exit.code ?? null, signal: exit.signal ?? null };
  }

  // How a process was started, from its .json file, or undefined when that isn't one.
  private static startedOf(file: string) {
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

  // The file of the process named name that ends in extension: .json, .jsonl, .plugin or .mcp.
  private fileOf(name: string, extension: string) {
    return path.join(this.dataDir, `${name}${extension}`);
  }
}

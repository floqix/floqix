// The host server's socket (see CLAUDE.md, beside src/), which host-server connect joins
// the app to. Each connection sends requests and gets their answers, and the events of
// the processes it follows, a line of JSON each (see protocol.ts).
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { IncomingLines } from './incomingLines.ts';
import { PreviewPages } from './previewPages.ts';
import type { Listener } from '../interfaces/Listener.ts';
import type { Requests } from '../interfaces/Requests.ts';
import type { SkillFile } from '../interfaces/SkillFile.ts';
import type { Pairing } from '../pairing.ts';
import type { Processes } from '../processes/processes.ts';
import { Protocol, type Method, type Response } from '../protocol.ts';
import { Refusal } from '../refusal.ts';
import { SyncedSkills } from '../synced-skills/syncedSkills.ts';
import { Worktrees } from '../worktrees/worktrees.ts';

type Id = number | string | null;
type Params = Record<string, unknown>;

export class Server {
  // Whether a server answers at socketPath.
  private static answers(socketPath: string) {
    return new Promise<boolean>((resolve) => {
      const probe = net.connect(socketPath);
      probe.once('connect', () => {
        probe.destroy();
        resolve(true);
      });
      probe.once('error', () => resolve(false));
    });
  }

  // Listens for connections at socketPath, a Unix socket's path (a named pipe's in the
  // tests on Windows), and serves processes to each, and the pairing codes the app's
  // commands left (pairing), when there are any to prove. A socket file left by a server
  // that was killed would keep it from listening, so it goes first, unless a server
  // answers there.
  static async listen(socketPath: string, processes: Processes, log: (message: string) => void = () => {}, pairing?: Pairing) {
    if (await Server.answers(socketPath)) throw new Error(`A host server is running at ${socketPath} already.`);
    Server.removeOldSocketFile(socketPath);
    const server = net.createServer((socket) => new Connection(socket, processes, log, pairing));
    await Server.startListening(server, socketPath);
    return server;
  }

  // Removes the socket file at socketPath that a server that was killed left there.
  private static removeOldSocketFile(socketPath: string) {
    try {
      fs.rmSync(socketPath, { force: true });
    } catch {
      // A named pipe isn't a file, and goes when its server does.
    }
  }

  // Has server listen at socketPath, and resolves once it does, or rejects with why it
  // can't.
  private static startListening(server: net.Server, socketPath: string) {
    return new Promise<void>((resolve, reject) => {
      server.once('error', reject);
      server.listen(socketPath, () => {
        server.off('error', reject);
        resolve();
      });
    });
  }
}

// A connection to the socket, which listen makes for each. It's the listener of the
// processes it follows, which send it their events.
class Connection implements Listener {
  // The longest request a connection may send, in characters. A message to claude can carry
  // images, so it's generous, but it keeps one connection from filling the server's memory.
  private static readonly MAX_REQUEST_LENGTH = 64 * 1024 * 1024;

  private readonly processes: Processes;
  private readonly log: (message: string) => void;
  private readonly pairing: Pairing | undefined;
  private greeted = false;
  // The requests coming in, a line each, with the one still coming kept in pieces until
  // its line ends.
  private readonly incoming = new IncomingLines();
  // Set once the connection is closing, for a request too long, after which nothing more
  // it sends is read.
  private closing = false;
  private readonly socket: net.Socket;

  // Serves one connection (socket): answers its requests, a line each, in the order they
  // come (see protocol.ts for those that take longer), about processes, about forks'
  // worktrees, about synced skills, and proving pairing codes (pairing), where there are any. It has to say
  // hello, with the server's protocol, before anything else.
  constructor(socket: net.Socket, processes: Processes, log: (message: string) => void, pairing: Pairing | undefined) {
    this.socket = socket;
    this.processes = processes;
    this.log = log;
    this.pairing = pairing;
    log('a connection opened');

    socket.setEncoding('utf8');
    socket.on('data', (chunk: string) => {
      if (this.closing) return;
      for (const line of this.incoming.add(chunk)) if (line.trim()) this.handle(line);
      if (this.incoming.isLongerThan(Connection.MAX_REQUEST_LENGTH)) {
        this.reply({ id: null, error: { message: `A request was longer than ${Connection.MAX_REQUEST_LENGTH} characters, so the connection is closing.` } });
        this.closing = true;
        this.incoming.drop();
        socket.end();
      }
    });
    socket.on('close', () => {
      processes.detachAll(this);
      log('a connection closed');
    });
    // A connection that breaks closes, which is all that's done about it.
    socket.on('error', () => {});
  }

  // Sends text over the connection while it's open: an answer, or events of the processes
  // it follows.
  send(text: string) {
    if (this.socket.writable) this.socket.write(text);
  }

  private static isObject(value: unknown): value is Params {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }

  // The params a request names (name), each checked to be what it should, as anything can
  // come in on a connection. An invalid request is rejected, saying why.
  private static text(params: Params, name: string) {
    const value = params[name];
    if (typeof value !== 'string') throw new Refusal(`${name} has to be a string.`);
    return value;
  }

  // The same, or undefined when the request leaves it out.
  private static textIfAny(params: Params, name: string) {
    return params[name] === undefined ? undefined : Connection.text(params, name);
  }

  private static texts(params: Params, name: string) {
    const value = params[name];
    if (!Array.isArray(value) || !value.every((each) => typeof each === 'string')) throw new Refusal(`${name} has to be an array of strings.`);
    return value;
  }

  private static count(params: Params, name: string, least: number) {
    const value = params[name];
    if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < least) {
      throw new Refusal(`${name} has to be an integer, ${least} or more.`);
    }
    return value;
  }

  private static flag(params: Params, name: string) {
    const value = params[name];
    if (value !== undefined && typeof value !== 'boolean') throw new Refusal(`${name} has to be true or false.`);
    return value === true;
  }

  // The folder a request names. A relative path would start from the folder that the server
  // runs in, which the app doesn't know.
  private static folder(params: Params) {
    const folder = Connection.text(params, 'folder');
    if (!path.isAbsolute(folder)) throw new Refusal('folder has to be an absolute path.');
    return folder;
  }

  // The files of the skill a request brings.
  private static skillFiles(params: Params): SkillFile[] {
    const { files } = params;
    if (!Array.isArray(files)) throw new Refusal('files has to be an array.');
    return files.map((file: unknown) => {
      if (!Connection.isObject(file)) throw new Refusal('Each of files has a path, data and executable.');
      return { path: Connection.text(file, 'path'), data: Connection.text(file, 'data'), executable: Connection.flag(file, 'executable') };
    });
  }

  private static signal(params: Params) {
    if (params.signal === undefined) return undefined;
    const known = Protocol.SIGNALS.find((each) => each === params.signal);
    if (!known) throw new Refusal(`signal has to be one of ${Protocol.SIGNALS.join(', ')}.`);
    return known;
  }

  private reply(response: Response) {
    this.send(`${JSON.stringify(response)}\n`);
  }

  // Answers the request id, for method, with why it failed (error), which goes to the log
  // too unless the request was only rejected.
  private replyFailure(id: number | string, method: string, error: unknown) {
    if (!(error instanceof Refusal)) this.log(`${method} failed: ${error instanceof Error ? error.stack : String(error)}`);
    this.reply({ id, error: { message: error instanceof Error ? error.message : String(error) } });
  }

  // Answers the request id, for method, once answer has resolved, with what it resolved
  // with, or with why it rejected. The requests after it don't wait for that.
  private replyLater(id: number | string, method: string, answer: Promise<Requests[Method]['result']>) {
    answer.then(
      (result) => this.reply({ id, result }),
      (error: unknown) => this.replyFailure(id, method, error),
    );
  }

  private handle(line: string) {
    let request: unknown;
    try {
      request = JSON.parse(line);
    } catch {
      return this.reply({ id: null, error: { message: "A request wasn't JSON." } });
    }
    const id: Id = Connection.isObject(request) && (typeof request.id === 'number' || typeof request.id === 'string') ? request.id : null;
    if (!Connection.isObject(request) || id === null || typeof request.method !== 'string') {
      return this.reply({ id, error: { message: 'A request has an id, a method and its params.' } });
    }
    const { method } = request;
    try {
      this.answer(id, method, Connection.isObject(request.params) ? request.params : {});
    } catch (error) {
      this.replyFailure(id, method, error);
    }
  }

  private answer(id: number | string, method: string, params: Params) {
    if (method === 'hello') {
      const protocol = Connection.count(params, 'protocol', 0);
      if (protocol !== Protocol.VERSION) {
        const which = protocol < Protocol.VERSION ? 'the app' : 'the container';
        throw new Refusal(`The app speaks version ${protocol} of the container's protocol, and this container speaks ${Protocol.VERSION}: update ${which}.`);
      }
      this.greeted = true;
      return this.reply({ id, result: { protocol: Protocol.VERSION } });
    }
    if (!this.greeted) throw new Refusal('Say hello first, with the version of the protocol the app speaks.');
    const { processes } = this;
    switch (method) {
      case 'start': {
        const cwd = Connection.textIfAny(params, 'cwd') ?? os.homedir();
        const links = Connection.flag(params, 'links');
        const started = processes.start(Connection.text(params, 'process'), Connection.texts(params, 'args'), cwd, this, { links });
        return this.reply({ id, result: started });
      }
      case 'attach': {
        const attachment = processes.attach(Connection.text(params, 'process'), Connection.count(params, 'after', 0), this);
        this.reply({ id, result: attachment.result });
        return attachment.follow();
      }
      case 'detach':
        processes.detach(Connection.text(params, 'process'), this);
        return this.reply({ id, result: {} });
      case 'write':
        processes.write(Connection.text(params, 'process'), Connection.count(params, 'input', 1), Connection.text(params, 'data'));
        return this.reply({ id, result: {} });
      case 'end':
        processes.end(Connection.text(params, 'process'), Connection.count(params, 'input', 1));
        return this.reply({ id, result: {} });
      case 'kill':
        processes.kill(Connection.text(params, 'process'), Connection.signal(params));
        return this.reply({ id, result: {} });
      case 'openLink':
        processes.openLink(Connection.text(params, 'process'), Connection.text(params, 'url'));
        return this.reply({ id, result: {} });
      case 'visit':
        return this.replyLater(id, method, processes.visit(Connection.text(params, 'process'), Connection.text(params, 'url')));
      case 'previewPage':
        return this.replyLater(id, method, PreviewPages.read(Connection.text(params, 'file')));
      case 'makeWorktree':
        return this.replyLater(id, method, Worktrees.make(Connection.folder(params)));
      case 'removeWorktree':
        return this.replyLater(id, method, Worktrees.remove(Connection.folder(params)).then(() => ({})));
      case 'syncedSkills':
        return this.replyLater(id, method, SyncedSkills.list(Connection.folder(params)).then((skills) => ({ skills })));
      case 'syncSkill': {
        const written = SyncedSkills.write(Connection.folder(params), Connection.text(params, 'name'), Connection.skillFiles(params));
        return this.replyLater(id, method, written.then(() => ({})));
      }
      case 'removeSyncedSkill':
        return this.replyLater(id, method, SyncedSkills.remove(Connection.folder(params), Connection.text(params, 'name')).then(() => ({})));
      case 'list':
        return this.reply({ id, result: { processes: processes.list() } });
      case 'forget':
        processes.forget(Connection.text(params, 'process'));
        return this.reply({ id, result: {} });
      case 'pair': {
        if (!this.pairing) throw new Refusal('This host server keeps no pairing codes.');
        const proof = this.pairing.prove(Connection.text(params, 'key'), Connection.text(params, 'nonce'));
        this.log('proved a pairing code');
        return this.reply({ id, result: { proof } });
      }
      default:
        throw new Refusal(`The host server has no method called ${method}.`);
    }
  }
}

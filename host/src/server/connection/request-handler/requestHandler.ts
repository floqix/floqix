// Carries out the requests of one connection: about processes, about forks' worktrees, the
// pages of previews, and proving pairing codes (see Requests). It answers each with what the
// request asked for, or throws a Refusal, saying why, for Connection to send.
import os from 'node:os';
import type { Listener } from '../../../interfaces/Listener.ts';
import type { Pairing } from '../../../pairing.ts';
import type { Processes } from '../../../processes/processes.ts';
import type { HostKind } from '../../../protocol.ts';
import { Refusal } from '../../../refusal.ts';
import { Worktrees } from '../../../worktrees/worktrees.ts';
import { Handshake } from './handshake.ts';
import { PreviewPages } from './previewPages.ts';
import type { RequestAnswer } from './RequestAnswer.ts';
import { RequestParams } from './requestParams.ts';

export class RequestHandler {
  private readonly processes: Processes;
  private readonly listener: Listener;
  private readonly log: (message: string) => void;
  private readonly pairing: Pairing | undefined;
  private readonly handshake: Handshake;

  // For the connection listener, which gets the events of the processes it follows, with
  // the pairing codes to prove (pairing), where there are any, on a server that
  // runs on kind.
  constructor(processes: Processes, listener: Listener, log: (message: string) => void, pairing: Pairing | undefined, kind: HostKind) {
    this.processes = processes;
    this.listener = listener;
    this.log = log;
    this.pairing = pairing;
    this.handshake = new Handshake(kind);
  }

  // Carries out method, with the params that came with it (given).
  answer(method: string, given: Record<string, unknown>): RequestAnswer {
    const params = new RequestParams(given);
    if (method === 'hello') return { result: this.handshake.hello(params.count('protocol', 0), params.textIfAny('kind')) };
    this.handshake.require();
    const { processes, listener } = this;
    switch (method) {
      case 'start': {
        const cwd = params.textIfAny('cwd') ?? os.homedir();
        const links = params.flag('links');
        const started = processes.start(params.text('process'), params.texts('args'), cwd, listener, { links });
        return { result: started };
      }
      case 'attach': {
        const attachment = processes.attach(params.text('process'), params.count('after', 0), listener);
        return { result: attachment.result, afterReply: () => attachment.follow() };
      }
      case 'detach':
        processes.detach(params.text('process'), listener);
        return { result: {} };
      case 'write':
        processes.write(params.text('process'), params.count('input', 1), params.text('data'));
        return { result: {} };
      case 'end':
        processes.end(params.text('process'), params.count('input', 1));
        return { result: {} };
      case 'kill':
        processes.kill(params.text('process'), params.signal());
        return { result: {} };
      case 'openLink':
        processes.openLink(params.text('process'), params.text('url'));
        return { result: {} };
      case 'visit':
        return { result: processes.visit(params.text('process'), params.text('url')) };
      case 'previewPage':
        return { result: PreviewPages.read(params.text('file')) };
      case 'makeWorktree':
        return { result: Worktrees.make(params.folder()) };
      case 'removeWorktree':
        return { result: Worktrees.remove(params.folder()).then(() => ({})) };
      case 'list':
        return { result: { processes: processes.list() } };
      case 'forget':
        processes.forget(params.text('process'));
        return { result: {} };
      case 'pair': {
        if (!this.pairing) throw new Refusal('This host server keeps no pairing codes.');
        const proof = this.pairing.prove(params.text('key'), params.text('nonce'));
        this.log('proved a pairing code');
        return { result: { proof } };
      }
      default:
        throw new Refusal(`The host server has no method called ${method}.`);
    }
  }
}

// Runs in the main process (see the top of main.ts): what the chat is told when the claude it
// works with (see TabClaude in tabClaude.main.ts) can't start, or a turn of its goes wrong.
// On a host where Claude Code isn't installed or Claude isn't signed in, the error is marked
// (signIn), for the chat to install it or sign it in there. Whatever shows the sign-in on the
// host hears of it too (see HostSignIns), and that Claude can work there once a turn goes well.
import type { HostConnection } from '../../../../../lib/host-connection/hostConnection.main.ts';
import { HostSignIns } from '../../../../../lib/host-sign-ins/hostSignIns.main.ts';
import type { StreamMessage } from '../../interfaces/StreamMessage.main.ts';
import { SignedOutNotice } from './signedOutNotice.main.ts';

export class ClaudeProblems {
  // The connection to the host claude runs on, or undefined for one on the local machine.
  private readonly host: HostConnection | undefined;

  constructor(host: HostConnection | undefined) {
    this.host = host;
  }

  // Why claude couldn't start (error), or go on. A host can be without Claude Code, as a
  // container that has been recreated can be.
  starting(error: NodeJS.ErrnoException): { error: string; signIn?: true } {
    if (error.code !== 'ENOENT') return { error: error.message };
    if (!this.host) return { error: 'Could not find the claude command. Is Claude Code installed?' };
    const { id, name } = this.host.host;
    HostSignIns.notInstalled(id);
    return { error: `Claude Code isn't installed on ${name}.`, signIn: true };
  }

  // Claude's sign-in has failed in a turn, whose error says so in words that may not name
  // /login (see inTurn).
  signInFailed() {
    if (this.host) HostSignIns.signedOut(this.host.host.id);
  }

  // Nothing went wrong in a turn that has ended (result). Only one that the model answered
  // in shows that Claude's sign-in works, which one claude answered by itself, such as a slash
  // command's, doesn't.
  noneIn(result: StreamMessage) {
    if (this.host && result.usage?.output_tokens) HostSignIns.works(this.host.host.id);
  }

  // What went wrong in a turn that ended in an error (result), as claude says it. A claude
  // on a host that isn't signed in there says to run /login, which takes a terminal, so
  // its error says only that it isn't.
  inTurn(result: StreamMessage): { error: string; signIn?: true } {
    const errors = result.errors?.filter((each) => typeof each === 'string').join('\n');
    const error = result.result || errors || result.subtype || '';
    if (!this.host || !SignedOutNotice.matches(error)) return { error };
    const { id, name } = this.host.host;
    HostSignIns.signedOut(id);
    return { error: `Claude isn't signed in on ${name}.`, signIn: true };
  }
}

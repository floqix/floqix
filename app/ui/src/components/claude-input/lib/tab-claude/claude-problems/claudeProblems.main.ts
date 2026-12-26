// Runs in the main process (see the top of main.ts): what the chat is told when the claude it
// works with (see TabClaude in tabClaude.main.ts) can't start, or a turn of its goes wrong.
// On a host where Claude Code isn't installed or Claude isn't signed in, the error is marked
// (signIn), for the chat to install it or sign it in there, and whatever shows the sign-in
// on the host hears of it (see HostSignIns).
import type { HostConnection } from '../../../../../lib/host-clients/host-client/host-connection/hostConnection.main.ts';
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

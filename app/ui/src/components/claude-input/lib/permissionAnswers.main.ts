// Runs in the main process (see the top of main.ts): the answers claude gets to its requests to
// use a tool (see PermissionRequests in permissionRequests.main.ts): yours to one of them, or to
// the questions Claude asks you through one (see askedQuestions.main.ts).
import type { PermissionDecision } from '../../../lib/bridge.ts';
import type { PermissionResult } from '../../../lib/claude-client/claudeClient.main.ts';
import type { ToolPermissionAsk } from '../../../lib/claude-client/interfaces/ToolPermissionAsk.main.ts';
import { AskedQuestions, type QuestionsReply } from './askedQuestions.main.ts';
import { PermissionOffers } from './permissionOffers.main.ts';

export class PermissionAnswers {
  // The answers the page can give (see PermissionDecision in src/lib/bridge.ts).
  static readonly DECISIONS: PermissionDecision[] = ['allow', 'allow-session', 'allow-always', 'deny'];

  // What claude tells Claude when you deny a call, in Claude Code's own words, which it
  // also uses as it stops Claude there.
  private static readonly DENIED =
    "The user doesn't want to proceed with this tool use. The tool use was rejected (eg. if it was a file edit, the new_string was NOT written to the file). STOP what you are doing and wait for the user to tell you how to proceed.";

  // Your answer (decision) to claude's request (ask), as claude takes it:
  // - 'allow': the call goes ahead as Claude made it.
  // - 'allow-session': it goes ahead, and claude applies what it offered for the session,
  //   when that's how the session allows it (see changesOf). What the app keeps for the
  //   rest of the session is grant's.
  // - 'allow-always': it goes ahead, and claude applies what it offered with it, or allows
  //   it just this once when it offered nothing.
  // - 'deny': claude tells Claude you didn't want the call, as Claude Code does, and stops
  //   it there, as No does in Claude Code, ending its turn.
  static answer(ask: ToolPermissionAsk, decision: PermissionDecision): PermissionResult {
    if (decision === 'deny') return { behavior: 'deny', message: PermissionAnswers.DENIED, interrupt: true };
    const updates = PermissionOffers.changesOf(ask, decision);
    return { ...PermissionAnswers.allow(ask), ...(updates && { updatedPermissions: updates }) };
  }

  // The answer that allows claude's request (ask), with nothing more: the call goes ahead as
  // Claude made it.
  static allow(ask: ToolPermissionAsk): PermissionResult {
    return { behavior: 'allow', updatedInput: ask.input ?? {} };
  }

  // Your answer (reply) to the questions claude asks in its request (ask), which lets the call
  // go ahead: what the tool was called with, with your answers beside the questions, or your
  // reply in place of them (see AskedQuestions.withAnswer).
  static answerQuestions(ask: ToolPermissionAsk, reply: QuestionsReply): PermissionResult {
    return { behavior: 'allow', updatedInput: AskedQuestions.withAnswer(ask.input, reply) };
  }
}

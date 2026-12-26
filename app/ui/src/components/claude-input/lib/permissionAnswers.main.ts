// Runs in the main process (see the top of main.ts): the lines the app answers claude's
// requests with (see PermissionRequests in permissionRequests.main.ts), as claude reads
// them: your answer to one to use a tool, or to the questions Claude asks you through one
// (see askedQuestions.main.ts). Any other request claude makes of the app is refused
// (refusal), as the Agent SDK refuses one it doesn't know, so claude doesn't wait on it
// for ever.
import type { PermissionDecision } from '../../../lib/bridge.ts';
import { AskedQuestions, type QuestionsReply } from './askedQuestions.main.ts';
import type { ToolPermissionAsk } from '../../../lib/claude-client/interfaces/ToolPermissionAsk.main.ts';
import { PermissionOffers } from './permissionOffers.main.ts';

export class PermissionAnswers {
  // The answers the page can give (see PermissionDecision in src/lib/bridge.ts).
  static readonly DECISIONS: PermissionDecision[] = ['allow', 'allow-session', 'allow-always', 'deny'];

  // What claude tells Claude when you deny a call, in Claude Code's own words, which it
  // also uses as it stops Claude there.
  private static readonly DENIED =
    "The user doesn't want to proceed with this tool use. The tool use was rejected (eg. if it was a file edit, the new_string was NOT written to the file). STOP what you are doing and wait for the user to tell you how to proceed.";

  // claude's line with your answer (decision) to its request with the ID id (ask):
  // - 'allow': the call goes ahead as Claude made it.
  // - 'allow-session': it goes ahead, and claude applies what it offered for the session,
  //   when that's how the session allows it (see changesOf). What the app keeps for the
  //   rest of the session is grant's.
  // - 'allow-always': it goes ahead, and claude applies what it offered with it, or allows
  //   it just this once when it offered nothing.
  // - 'deny': claude tells Claude you didn't want the call, as Claude Code does, and stops
  //   it there, as No does in Claude Code, ending its turn.
  static answer(id: string, ask: ToolPermissionAsk, decision: PermissionDecision) {
    if (decision === 'deny') return PermissionAnswers.answerLine(id, { behavior: 'deny', message: PermissionAnswers.DENIED, interrupt: true });
    const updates = PermissionOffers.changesOf(ask, decision);
    return PermissionAnswers.answerLine(id, {
      behavior: 'allow',
      updatedInput: ask.input ?? {},
      ...(updates && { updatedPermissions: updates }),
    });
  }

  // claude's line allowing its request with the ID id (ask), with nothing more: the call
  // goes ahead as Claude made it.
  static allow(id: string, ask: ToolPermissionAsk) {
    return PermissionAnswers.answerLine(id, { behavior: 'allow', updatedInput: ask.input ?? {} });
  }

  // claude's line with your answer (reply) to the questions it asks in its request with
  // the ID id (ask), which lets the call go ahead: what the tool was called with, with
  // your answers beside the questions, or your reply in place of them (see
  // AskedQuestions.withAnswer).
  static answerQuestions(id: string, ask: ToolPermissionAsk, reply: QuestionsReply) {
    return PermissionAnswers.answerLine(id, { behavior: 'allow', updatedInput: AskedQuestions.withAnswer(ask.input, reply) });
  }

  // claude's line refusing its request with the ID id, of a kind (subtype) the app doesn't
  // answer, as the Agent SDK refuses one it doesn't know.
  static refusal(id: string, subtype: unknown) {
    const error = `The app doesn't answer ${typeof subtype === 'string' ? subtype : 'such'} requests.`;
    return `${JSON.stringify({ type: 'control_response', response: { subtype: 'error', request_id: id, error } })}\n`;
  }

  // claude's control_response line answering its request with the ID id with response.
  private static answerLine(id: string, response: Record<string, unknown>) {
    return `${JSON.stringify({ type: 'control_response', response: { subtype: 'success', request_id: id, response } })}\n`;
  }
}

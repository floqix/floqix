// Runs in the main process (see the top of main.ts): what Claude asks you before it
// acts, in the chat's runs (see TabClaude in lib/tab-claude/tabClaude.main.ts).
//
// claude asks the app, where it would ask you in Claude Code, once it's started with
// --permission-prompt-tool stdio, as the Claude Agent SDK starts it: for a tool call
// that the permission mode doesn't allow, and for one that an ask rule in the settings
// holds for you, such as this project's rules for its protected CLAUDE.md files (in
// .claude/settings.json). Without that flag it denies all of them. It prints a
// control_request line of subtype can_use_tool (ToolPermissionAsk below) and waits for a
// control_response line on its stdin with the same request_id. When it no longer needs
// the answer, as when you stop Claude, it prints a control_cancel_request line with that
// ID instead.
//
// PermissionRequests.of turns such a request into what the chat shows (PermissionRequest in
// src/lib/bridge.ts), with what you can allow beyond the call (see PermissionOffers), and
// PermissionAnswers turns your answer into claude's line. Questions Claude asks you
// through such a request (AskUserQuestion) go to the chat with the request, which asks
// them in the conversation (see askedQuestions.main.ts). What you allow for the rest of a
// chat's session is kept with the chat (see SessionGrants). One for a tool of the app's own
// that needs your permission each time goes to the chat in the tool's words, with nothing to
// allow beyond the call (see ToolPermission).
import type { ToolPermission } from '../../../../../lib/app-mcp-server/interfaces/ToolPermission.main.ts';
import type { PermissionMode, PermissionRequest } from '../../../../../lib/bridge.ts';
import { StepPayloads } from '../stepPayloads.main.ts';
import { ToolKinds } from '../../toolKinds.main.ts';
import { WriteDiff } from '../writeDiff.main.ts';
import { AskedQuestions } from '../../askedQuestions.main.ts';
import { AskText } from '../../askText.main.ts';
import type { PermissionUpdate } from '../../../../../lib/claude-client/interfaces/PermissionUpdate.main.ts';
import type { ToolPermissionAsk } from '../../../../../lib/claude-client/interfaces/ToolPermissionAsk.main.ts';
import { PermissionOffers } from '../../permissionOffers.main.ts';

export class PermissionRequests {
  // Where an ask rule is kept, by claude's name for each place, for the line that says why
  // claude asks.
  private static readonly RULE_PLACES: Record<string, string> = {
    projectSettings: "the project's .claude/settings.json",
    localSettings: "the project's .claude/settings.local.json",
    userSettings: 'your ~/.claude/settings.json',
    policySettings: "your organization's managed settings",
    flagSettings: 'the settings claude was started with',
    cliArg: "claude's command line",
    session: 'this session',
  };

  // The permission modes the text box's picker has, by claude's name for each, for one
  // that allowing a request for the session switches Claude to (see sessionModeOf). Plan
  // isn't one.
  private static readonly PICKER_MODES: Record<string, PermissionMode> = {
    acceptEdits: 'acceptEdits',
    auto: 'auto',
    bypassPermissions: 'bypassPermissions',
    default: 'manual',
    manual: 'manual',
    dontAsk: 'dontAsk',
  };

  // What the chat shows of claude's request with the ID id (ask; see PermissionRequest in
  // src/lib/bridge.ts): for a write, the change it asks for as a diff's lines, its first
  // WriteDiff.MAX_PATCH characters (see WriteDiff.callPatchLines), and for any other
  // call its subject. An offer of claude's that lasts only for the session is the
  // session's way to allow it (see sessionOptionOf), or else isn't shown, as the ask rule
  // that holds the call would still ask; one that lasts beyond it is the way to allow it
  // from now on. Questions Claude asks you are the questions, with the first as the
  // question, and the ID of the call that asks them (see questionsRequestOf).
  static of(id: string, ask: ToolPermissionAsk): PermissionRequest {
    const tool = AskText.toolOf(ask);
    const questions = tool === AskedQuestions.TOOL ? PermissionRequests.questionsRequestOf(id, ask) : undefined;
    if (questions) return questions;
    const request: PermissionRequest = { id, tool, question: PermissionRequests.questionOf(ask, tool) };
    const reason = PermissionRequests.reasonOf(ask);
    if (reason) request.reason = reason;
    const lines = ToolKinds.of(tool) === 'write' ? WriteDiff.callPatchLines(ask.input) : [];
    if (lines.length > 0) {
      const patch = lines.join('\n');
      request.patch = patch.slice(0, WriteDiff.MAX_PATCH);
      request.patchCut = patch.length > WriteDiff.MAX_PATCH;
    } else {
      const subject = PermissionRequests.subjectOf(ask, tool);
      if (subject) request.subject = subject;
    }
    const session = PermissionOffers.sessionOptionOf(ask);
    if (session) {
      request.sessionAllowLabel = session.label;
      const mode = session.updates && PermissionRequests.sessionModeOf(session.updates);
      if (mode) request.sessionMode = mode;
    }
    const offer = PermissionOffers.offerOf(ask);
    if (offer && !offer.session) request.alwaysAllowLabel = offer.label;
    return request;
  }

  // What the chat shows of claude's request with the ID id (ask) for the questions Claude
  // asks you: the questions, with the first as the question, and the ID of the call that
  // asks them (toolUseId), where the chat asks them; or undefined when the call holds
  // none that can be asked, which is then asked as any other call is.
  private static questionsRequestOf(id: string, ask: ToolPermissionAsk): PermissionRequest | undefined {
    const questions = AskedQuestions.of(ask.input);
    const first = questions?.[0];
    if (!questions || !first) return undefined;
    const toolUseId = AskText.plain(ask.tool_use_id);
    return { id, tool: AskedQuestions.TOOL, question: first.question, questions, ...(toolUseId && { toolUseId }) };
  }

  // What the chat shows of claude's request with the ID id (ask) to use a tool of the app's
  // own that needs your permission each time: what the tool asks (permission).
  static ofAppTool(id: string, ask: ToolPermissionAsk, { question, reason, subject, allowLabel }: ToolPermission): PermissionRequest {
    return { id, tool: AskText.toolOf(ask), question, reason, subject: subject.slice(0, StepPayloads.MAX_PAYLOAD), ...(allowLabel && { allowLabel }) };
  }

  // The question to put to you about the call, in Claude Code's words when it sends its
  // own. Otherwise, as Claude Code asks: whether to make an edit to a file, named by its
  // path from the folder Claude works in, or to write one; whether to run a command; and
  // for any other tool, whether to allow it.
  private static questionOf(ask: ToolPermissionAsk, tool: string) {
    const title = AskText.plain(ask.title);
    if (title) return title;
    const kind = ToolKinds.of(tool);
    if (kind === 'command') return 'Do you want to run this command?';
    if (kind === 'write') {
      const input = ask.input ?? {};
      const name =
        AskText.plain(ask.description) ??
        AskText.plain(input.file_path) ??
        AskText.plain(input.notebook_path) ??
        'this file';
      return tool === 'Write' ? `Do you want to write ${name}?` : `Do you want to make this edit to ${name}?`;
    }
    return `Do you want to allow ${AskText.plain(ask.display_name) ?? tool}?`;
  }

  // Why claude asks, when it says: its own reason, such as that a path is outside the
  // folders Claude works in, or, for an ask rule, where the rule is.
  private static reasonOf(ask: ToolPermissionAsk) {
    const reason = AskText.plain(ask.decision_reason);
    if (reason) return reason;
    if (ask.decision_reason_type !== 'rule') return undefined;
    const place = PermissionRequests.RULE_PLACES[ask.decision_reason_rule_source ?? ''];
    return place ? `An ask rule in ${place} asks before this.` : 'An ask rule asks before this.';
  }

  // What a call other than a write is about, for the chat to show under the question: a
  // command's command, a plan's text, Claude Code's description of the call, such as a
  // path, or else what the tool was called with. Its first StepPayloads.MAX_PAYLOAD
  // characters.
  private static subjectOf(ask: ToolPermissionAsk, tool: string) {
    const input = ask.input ?? {};
    let subject: string | undefined;
    if (ToolKinds.of(tool) === 'command' && typeof input.command === 'string') subject = input.command;
    else if (typeof input.plan === 'string') subject = input.plan;
    else subject = AskText.plain(ask.description) ?? (Object.keys(input).length > 0 ? JSON.stringify(input, null, 2) : undefined);
    return subject?.slice(0, StepPayloads.MAX_PAYLOAD);
  }

  // The permission mode that claude's changes (updates) switch Claude to, when the text
  // box's picker has it (see PICKER_MODES).
  private static sessionModeOf(updates: PermissionUpdate[]): PermissionMode | undefined {
    const mode = updates.findLast((each) => each.type === 'setMode')?.mode;
    return mode !== undefined && Object.hasOwn(PermissionRequests.PICKER_MODES, mode) ? PermissionRequests.PICKER_MODES[mode] : undefined;
  }
}

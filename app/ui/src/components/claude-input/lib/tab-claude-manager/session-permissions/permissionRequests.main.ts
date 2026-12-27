// Runs in the main process (see the top of main.ts): what Claude asks you before it
// acts, in the chat's runs (see TabClaude in lib/tab-claude-manager/tab-claude/tabClaude.main.ts).
//
// claude asks the app, where it would ask you in Claude Code, once it's started with
// --permission-prompt-tool stdio, as the Claude Agent SDK starts it: for a tool call
// that the permission mode doesn't allow, and for one that an ask rule in the settings
// holds for you, such as this project's rules for its protected CLAUDE.md files (in
// .claude/settings.json). Without that flag it denies all of them. Each request has an ID,
// and claude waits for the answer to it, or says that it no longer needs one, as when you
// stop Claude (see permissionAsked and requestCancelled in ClaudeListener, in
// src/lib/claude-client/interfaces/).
//
// PermissionRequests.of turns such a request into what the chat shows (PermissionRequest in
// src/lib/bridge.ts), with what you can allow beyond the call (see PermissionOffers), and
// PermissionAnswers turns your answer into the one claude gets. Questions Claude asks you
// through such a request (AskUserQuestion) go to the chat with the request, which asks
// them in the conversation (see askedQuestions.main.ts). What you allow for the rest of a
// chat's session is kept with the chat (see SessionGrants). One for a tool of the app's own
// that needs your permission each time goes to the chat in the tool's words, with nothing to
// allow beyond the call (see ToolPermission).
import type { ToolPermission } from '../../../../../lib/app-mcp-server/interfaces/ToolPermission.main.ts';
import type { PermissionMode, PermissionRequest, ProposedChange } from '../../../../../lib/bridge.ts';
import { StepPayloads } from '../stepPayloads.main.ts';
import { ToolKinds } from '../toolKinds.main.ts';
import { AskedQuestions } from '../../askedQuestions.main.ts';
import { AskText } from './askText.main.ts';
import type { PermissionUpdate } from '../../../../../lib/claude-client/interfaces/PermissionUpdate.main.ts';
import type { ToolPermissionAsk } from '../../../../../lib/claude-client/interfaces/ToolPermissionAsk.main.ts';
import { PermissionOffers } from './permissionOffers.main.ts';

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
  // src/lib/bridge.ts): for a write, what it would change in the file (change; see
  // ProposedChanges), and for any other call its subject. An offer of claude's that lasts only
  // for the session is the session's way to allow it (see sessionOptionOf), or else isn't
  // shown, as the ask rule that holds the call would still ask; one that lasts beyond it is the
  // way to allow it from now on. Questions Claude asks you are the questions, with the first as
  // the question, and the ID of the call that asks them (see questionsRequestOf).
  static of(id: string, ask: ToolPermissionAsk, change?: ProposedChange): PermissionRequest {
    const tool = AskText.toolOf(ask);
    const questions = tool === AskedQuestions.TOOL ? PermissionRequests.questionsRequestOf(id, ask) : undefined;
    if (questions) return questions;
    const request: PermissionRequest = { id, tool, question: PermissionRequests.questionOf(ask, tool, change) };
    const reason = PermissionRequests.reasonOf(ask);
    if (reason) request.reason = reason;
    if (change) request.change = change;
    else {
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
  private static questionsRequestOf(id: string, ask: ToolPermissionAsk) {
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
  // own. Otherwise, as Claude Code asks: whether to make a change to a file (change); whether to
  // run a command; and for any other tool, whether to allow it.
  private static questionOf(ask: ToolPermissionAsk, tool: string, change?: ProposedChange) {
    const title = AskText.plain(ask.title);
    if (title) return title;
    if (change) return PermissionRequests.changeQuestionOf(change);
    if (ToolKinds.of(tool) === 'command') return 'Do you want to run this command?';
    return `Do you want to allow ${AskText.plain(ask.display_name) ?? tool}?`;
  }

  // Whether to make a change to a file: to edit it, to create it when it isn't there yet, or to
  // write it, when the app can't tell which.
  private static changeQuestionOf({ action, path }: ProposedChange) {
    if (action === 'edit') return `Do you want to make this edit to ${path}?`;
    return `Do you want to ${action} ${path}?`;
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
    return PermissionRequests.wholeSubjectOf(ask, tool)?.slice(0, StepPayloads.MAX_PAYLOAD);
  }

  // What a call other than a write is about (see subjectOf), all of it.
  private static wholeSubjectOf(ask: ToolPermissionAsk, tool: string) {
    const input = ask.input ?? {};
    if (ToolKinds.of(tool) === 'command' && typeof input.command === 'string') return input.command;
    if (typeof input.plan === 'string') return input.plan;
    return AskText.plain(ask.description) ?? (Object.keys(input).length > 0 ? JSON.stringify(input, null, 2) : undefined);
  }

  // The permission mode that claude's changes (updates) switch Claude to, when the text
  // box's picker has it (see PICKER_MODES).
  private static sessionModeOf(updates: PermissionUpdate[]) {
    const mode = updates.findLast((each) => each.type === 'setMode')?.mode;
    return mode !== undefined && Object.hasOwn(PermissionRequests.PICKER_MODES, mode) ? PermissionRequests.PICKER_MODES[mode] : undefined;
  }
}

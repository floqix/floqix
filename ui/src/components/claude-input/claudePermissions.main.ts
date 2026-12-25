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
// ClaudePermissions.requestOf turns such a request into what the chat shows
// (PermissionRequest in src/lib/bridge.ts), and answer turns your answer into claude's
// line. Questions Claude asks you through such a request (AskUserQuestion) go to the
// chat with the request, which asks them in the conversation, and answerQuestions gives
// claude your answers (see askedQuestions.main.ts). Any other request claude makes of
// the app is refused (refusal), as the Agent SDK refuses one it doesn't know, so claude
// doesn't wait on it for ever.
//
// What you allow for the rest of a chat's session is kept with the chat, in an instance
// of ClaudePermissions, because the claude the chat works with keeps it only while it
// runs, and the one the chat starts after it, as once it has been closed for having
// nothing to do, knows nothing of it; and because an ask rule asks whatever claude has
// been allowed. So the app answers a call you've allowed for the session itself
// (grantedAnswer), and starts each later claude with the rules and folders you've
// allowed it for the session (grantArgs, grantedFolders).
import fs from 'node:fs';
import path from 'node:path';
import type { PermissionDecision, PermissionMode, PermissionRequest } from '../../lib/bridge.ts';
import { ClaudeSteps } from './claudeSteps.main.ts';
import { AskedQuestions, type QuestionsReply } from './lib/askedQuestions.main.ts';
import type { PermissionUpdate } from './lib/interfaces/PermissionUpdate.main.ts';
import type { SessionGrants } from './lib/interfaces/SessionGrants.main.ts';
import type { ToolPermissionAsk } from './lib/interfaces/ToolPermissionAsk.main.ts';

// An instance is what you've allowed for the rest of a chat's session, beyond answering
// each request (see grant): the calls Claude may make again without asking you (calls,
// by the keys callGrantOf gives them), which the app answers itself (see grantedAnswer);
// and the rules and folders that claude's offers allowed for the session (rules, written
// as --allowedTools takes them, and folders), which each claude the chat starts later is
// started with (see grantArgs and grantedFolders). A permission mode that an offer
// switched to is kept by the text box's picker instead (see sessionMode in
// PermissionRequest). A new one has allowed nothing.
export class ClaudePermissions {
  // The answers the page can give (see PermissionDecision in src/lib/bridge.ts).
  static readonly DECISIONS: PermissionDecision[] = ['allow', 'allow-session', 'allow-always', 'deny'];

  // What claude tells Claude when you deny a call, in Claude Code's own words, which it
  // also uses as it stops Claude there.
  private static readonly DENIED =
    "The user doesn't want to proceed with this tool use. The tool use was rejected (eg. if it was a file edit, the new_string was NOT written to the file). STOP what you are doing and wait for the user to tell you how to proceed.";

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

  // Claude Code's permission modes, by the name claude gives each, as the permission mode
  // picker names them.
  private static readonly MODE_NAMES: Record<string, string> = {
    acceptEdits: 'Accept Edits',
    auto: 'Auto',
    bypassPermissions: 'Bypass Permissions',
    default: 'Manual',
    manual: 'Manual',
    dontAsk: "Don't Ask",
    plan: 'Plan',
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

  private readonly calls: Set<string>;
  private readonly rules: Set<string>;
  private readonly folders: Set<string>;

  // What you've allowed for a session: nothing yet, or what was kept of it (kept) for a
  // session the app takes up when it opens again.
  constructor(kept: SessionGrants = { calls: [], rules: [], folders: [] }) {
    this.calls = new Set(kept.calls);
    this.rules = new Set(kept.rules);
    this.folders = new Set(kept.folders);
  }

  // What you've allowed for the session, to keep.
  kept(): SessionGrants {
    return { calls: [...this.calls], rules: [...this.rules], folders: [...this.folders] };
  }

  // What the chat shows of claude's request with the ID id (ask; see PermissionRequest in
  // src/lib/bridge.ts): for a write, the change it asks for as a diff's lines, its first
  // ClaudeSteps.MAX_PATCH characters (see ClaudeSteps.callPatchLines), and for any other
  // call its subject. An offer of claude's that lasts only for the session is the
  // session's way to allow it (see sessionOptionOf), or else isn't shown, as the ask rule
  // that holds the call would still ask; one that lasts beyond it is the way to allow it
  // from now on. Questions Claude asks you are the questions, with the first as the
  // question, and the ID of the call that asks them (see questionsRequestOf).
  static requestOf(id: string, ask: ToolPermissionAsk): PermissionRequest {
    const tool = ClaudePermissions.toolOf(ask);
    const questions = tool === AskedQuestions.TOOL ? ClaudePermissions.questionsRequestOf(id, ask) : undefined;
    if (questions) return questions;
    const request: PermissionRequest = { id, tool, question: ClaudePermissions.questionOf(ask, tool) };
    const reason = ClaudePermissions.reasonOf(ask);
    if (reason) request.reason = reason;
    const lines = ClaudeSteps.kindOf(tool) === 'write' ? ClaudeSteps.callPatchLines(ask.input) : [];
    if (lines.length > 0) {
      const patch = lines.join('\n');
      request.patch = patch.slice(0, ClaudeSteps.MAX_PATCH);
      request.patchCut = patch.length > ClaudeSteps.MAX_PATCH;
    } else {
      const subject = ClaudePermissions.subjectOf(ask, tool);
      if (subject) request.subject = subject;
    }
    const session = ClaudePermissions.sessionOptionOf(ask, tool);
    if (session) {
      request.sessionAllowLabel = session.label;
      const mode = session.updates && ClaudePermissions.sessionModeOf(session.updates);
      if (mode) request.sessionMode = mode;
    }
    const offer = ClaudePermissions.offerOf(ask);
    if (offer && !offer.session) request.alwaysAllowLabel = offer.label;
    return request;
  }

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
    if (decision === 'deny') return ClaudePermissions.answerLine(id, { behavior: 'deny', message: ClaudePermissions.DENIED, interrupt: true });
    const updates = ClaudePermissions.changesOf(ask, decision);
    return ClaudePermissions.answerLine(id, {
      behavior: 'allow',
      updatedInput: ask.input ?? {},
      ...(updates && { updatedPermissions: updates }),
    });
  }

  // claude's line with your answer (reply) to the questions it asks in its request with
  // the ID id (ask), which lets the call go ahead: what the tool was called with, with
  // your answers beside the questions, or your reply in place of them (see
  // AskedQuestions.withAnswer).
  static answerQuestions(id: string, ask: ToolPermissionAsk, reply: QuestionsReply) {
    return ClaudePermissions.answerLine(id, { behavior: 'allow', updatedInput: AskedQuestions.withAnswer(ask.input, reply) });
  }

  // claude's line refusing its request with the ID id, of a kind (subtype) the app doesn't
  // answer, as the Agent SDK refuses one it doesn't know.
  static refusal(id: string, subtype: unknown) {
    const error = `The app doesn't answer ${typeof subtype === 'string' ? subtype : 'such'} requests.`;
    return `${JSON.stringify({ type: 'control_response', response: { subtype: 'error', request_id: id, error } })}\n`;
  }

  // Keeps what your answer (decision) to claude's request (ask) allows for the rest of the
  // chat's session (see above): for 'allow-session', the call itself, when the app grants
  // it (see callGrantOf), and the rules and folders that claude applies for the session
  // with the answer (see changesOf), which a later message's claude wouldn't otherwise
  // have.
  grant(ask: ToolPermissionAsk, decision: PermissionDecision) {
    if (decision === 'allow-session') {
      const key = ClaudePermissions.sessionOptionOf(ask, ClaudePermissions.toolOf(ask))?.key;
      if (key) this.calls.add(key);
    }
    for (const update of (ClaudePermissions.changesOf(ask, decision) ?? []).filter(ClaudePermissions.forSession)) {
      if (update.type === 'addRules' && update.behavior === 'allow') {
        for (const rule of update.rules ?? []) {
          const text = ClaudePermissions.ruleText(rule);
          if (text) this.rules.add(text);
        }
      } else if (update.type === 'addDirectories') {
        for (const folder of update.directories ?? []) {
          if (typeof folder === 'string' && path.isAbsolute(folder)) this.folders.add(folder);
        }
      }
    }
  }

  // claude's line allowing its request with the ID id (ask) without asking you, as you've
  // allowed the same call for the session (see grant), or undefined when you haven't, or
  // when claude says nothing kept from an earlier answer may answer it.
  grantedAnswer(id: string, ask: ToolPermissionAsk) {
    if (ask.suppress_always_allow_rule === true || ask.requires_user_interaction === true) return undefined;
    const call = ClaudePermissions.callGrantOf(ask, ClaudePermissions.toolOf(ask));
    if (!call || !this.calls.has(call.key)) return undefined;
    return ClaudePermissions.answerLine(id, { behavior: 'allow', updatedInput: ask.input ?? {} });
  }

  // claude's arguments that start a claude the chat starts later with the rules you've
  // allowed for the chat's session (see grant), as its --allowedTools flag takes them.
  grantArgs() {
    return this.rules.size > 0 ? ['--allowedTools', ...this.rules] : [];
  }

  // The folders you've allowed Claude for the chat's session (see grant) that are still
  // there, for a claude the chat starts later to be started with, as --add-dir takes them.
  grantedFolders() {
    return [...this.folders].filter((folder) => {
      try {
        return fs.statSync(folder).isDirectory();
      } catch {
        return false;
      }
    });
  }

  // text without the terminal's colour codes and the other control characters claude may
  // leave in what it says, but for tabs and line breaks; undefined when nothing's left.
  private static plainText(text: unknown) {
    if (typeof text !== 'string') return undefined;
    const plain = text
      .replace(/\u001b\[[0-?]*[ -/]*[@-~]/g, '')
      .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '')
      .trim();
    return plain || undefined;
  }

  // What the chat shows of claude's request with the ID id (ask) for the questions Claude
  // asks you: the questions, with the first as the question, and the ID of the call that
  // asks them (toolUseId), where the chat asks them; or undefined when the call holds
  // none that can be asked, which is then asked as any other call is.
  private static questionsRequestOf(id: string, ask: ToolPermissionAsk): PermissionRequest | undefined {
    const questions = AskedQuestions.of(ask.input);
    const first = questions?.[0];
    if (!questions || !first) return undefined;
    const toolUseId = ClaudePermissions.plainText(ask.tool_use_id);
    return { id, tool: AskedQuestions.TOOL, question: first.question, questions, ...(toolUseId && { toolUseId }) };
  }

  // The name of the tool claude asks to use (ask).
  private static toolOf(ask: ToolPermissionAsk) {
    return ClaudePermissions.plainText(ask.tool_name) ?? 'a tool';
  }

  // The question to put to you about the call, in Claude Code's words when it sends its
  // own. Otherwise, as Claude Code asks: whether to make an edit to a file, named by its
  // path from the folder Claude works in, or to write one; whether to run a command; and
  // for any other tool, whether to allow it.
  private static questionOf(ask: ToolPermissionAsk, tool: string) {
    const title = ClaudePermissions.plainText(ask.title);
    if (title) return title;
    const kind = ClaudeSteps.kindOf(tool);
    if (kind === 'command') return 'Do you want to run this command?';
    if (kind === 'write') {
      const input = ask.input ?? {};
      const name =
        ClaudePermissions.plainText(ask.description) ??
        ClaudePermissions.plainText(input.file_path) ??
        ClaudePermissions.plainText(input.notebook_path) ??
        'this file';
      return tool === 'Write' ? `Do you want to write ${name}?` : `Do you want to make this edit to ${name}?`;
    }
    return `Do you want to allow ${ClaudePermissions.plainText(ask.display_name) ?? tool}?`;
  }

  // Why claude asks, when it says: its own reason, such as that a path is outside the
  // folders Claude works in, or, for an ask rule, where the rule is.
  private static reasonOf(ask: ToolPermissionAsk) {
    const reason = ClaudePermissions.plainText(ask.decision_reason);
    if (reason) return reason;
    if (ask.decision_reason_type !== 'rule') return undefined;
    const place = ClaudePermissions.RULE_PLACES[ask.decision_reason_rule_source ?? ''];
    return place ? `An ask rule in ${place} asks before this.` : 'An ask rule asks before this.';
  }

  // What a call other than a write is about, for the chat to show under the question: a
  // command's command, a plan's text, Claude Code's description of the call, such as a
  // path, or else what the tool was called with. Its first ClaudeSteps.MAX_PAYLOAD
  // characters.
  private static subjectOf(ask: ToolPermissionAsk, tool: string) {
    const input = ask.input ?? {};
    let subject: string | undefined;
    if (ClaudeSteps.kindOf(tool) === 'command' && typeof input.command === 'string') subject = input.command;
    else if (typeof input.plan === 'string') subject = input.plan;
    else subject = ClaudePermissions.plainText(ask.description) ?? (Object.keys(input).length > 0 ? JSON.stringify(input, null, 2) : undefined);
    return subject?.slice(0, ClaudeSteps.MAX_PAYLOAD);
  }

  // Where a change to claude's permissions applies, by its destination: for the session,
  // or from now on in this project, in everyone's copy of it, or in every project. Unknown
  // for a place claude hasn't named before.
  private static scopeOf(destination: string | undefined) {
    if (destination === 'session' || destination === 'cliArg') return { always: false, where: 'this session' };
    if (destination === 'localSettings') return { always: true, where: 'in this project' };
    if (destination === 'projectSettings') return { always: true, where: 'in this project, for everyone' };
    if (destination === 'userSettings') return { always: true, where: 'in every project' };
    return undefined;
  }

  // Whether a change claude offers (update) lasts only for the session.
  private static forSession(update: PermissionUpdate) {
    return ClaudePermissions.scopeOf(update.destination)?.always === false;
  }

  // A rule claude offers, as its settings and its --allowedTools flag write it, such as
  // Bash(npm test:*); undefined for one without a tool.
  private static ruleText(rule: { toolName?: string; ruleContent?: string } | undefined) {
    if (!rule?.toolName) return undefined;
    return rule.ruleContent ? `${rule.toolName}(${rule.ruleContent})` : rule.toolName;
  }

  // A change claude offers with a request (update), in words, such as "Allow all edits
  // this session" or "Always allow Bash(npm test:*) in this project"; undefined for one
  // this app doesn't know, or one that doesn't allow more. Never a switch to Bypass
  // Permissions, which only the permission mode picker makes, as the Claude Code extension
  // for VS Code leaves it out: the chat's claude can switch to it (see TabClaude's args, in
  // lib/tab-claude/tabClaude.main.ts).
  private static updateLabel(update: PermissionUpdate) {
    const scope = ClaudePermissions.scopeOf(update.destination);
    if (!scope) return undefined;
    const allow = scope.always ? 'Always allow' : 'Allow';
    if (update.type === 'setMode' && update.mode === 'bypassPermissions') return undefined;
    if (update.type === 'setMode') {
      if (update.mode === 'acceptEdits') return scope.always ? 'Always allow all edits' : 'Allow all edits this session';
      const mode = ClaudePermissions.MODE_NAMES[update.mode ?? ''];
      return mode ? `Switch to ${mode} ${scope.always ? 'from now on' : 'for this session'}` : undefined;
    }
    if (update.type === 'addRules' && update.behavior === 'allow' && Array.isArray(update.rules) && update.rules.length > 0) {
      const rules = update.rules.map(ClaudePermissions.ruleText);
      if (rules.some((rule) => rule === undefined)) return undefined;
      return `${allow} ${rules.join(', ')} ${scope.where}`;
    }
    if (update.type === 'addDirectories' && Array.isArray(update.directories) && update.directories.length > 0) {
      return `${allow} access to ${update.directories.join(', ')} ${scope.where}`;
    }
    return undefined;
  }

  // What claude offers to allow with the request (updates, its permission_suggestions),
  // in words for the menu under Allow (label; see updateLabel), and whether all of it
  // lasts only for the session (session). undefined when it offers nothing, when it
  // mustn't offer that (suppress_always_allow_rule), or when it offers a change this app
  // can't put in words, as allowing it would apply all of them.
  private static offerOf(ask: ToolPermissionAsk) {
    if (ask.suppress_always_allow_rule === true || !Array.isArray(ask.permission_suggestions)) return undefined;
    const updates = ask.permission_suggestions;
    const labels = updates.map(ClaudePermissions.updateLabel);
    if (labels.length === 0 || labels.some((label) => label === undefined)) return undefined;
    return { updates, label: labels.join('; '), session: updates.every(ClaudePermissions.forSession) };
  }

  // Whether an ask rule in the settings holds the call for you (decision_reason_type
  // 'rule', or matched_ask_rule when claude gives its own reason), which asks whatever
  // claude's permission mode or its allow rules would let through.
  private static askRuleHolds(ask: ToolPermissionAsk) {
    return ask.decision_reason_type === 'rule' || ask.matched_ask_rule != null;
  }

  // The call that allowing the request for the session lets Claude make again without
  // asking you, by the key an instance keeps it under (see calls), with it in words: any
  // change to the same file, or the same command again. Other calls have none, as nothing
  // about them says what the same call would be.
  private static callGrantOf(ask: ToolPermissionAsk, tool: string) {
    const input = ask.input ?? {};
    const kind = ClaudeSteps.kindOf(tool);
    if (kind === 'write') {
      const file = [input.file_path, input.notebook_path].find((value) => typeof value === 'string' && value !== '');
      if (typeof file !== 'string') return undefined;
      const name = ClaudePermissions.plainText(ask.description) ?? ClaudePermissions.plainText(file) ?? 'this file';
      return { key: `file\n${path.normalize(file)}`, label: `Allow edits to ${name} this session` };
    }
    if (kind === 'command' && typeof input.command === 'string' && input.command.trim() !== '') {
      return { key: `command\n${tool}\n${input.command}`, label: 'Allow this command this session' };
    }
    return undefined;
  }

  // How you can allow the request for the rest of the session, if you can, in words
  // (label): with what claude offers, when all of it is for the session, such as every
  // edit or reads in a folder (updates; see offerOf), unless an ask rule holds the call,
  // as the rule would still ask; or else with the app's own grant of the call (key; see
  // callGrantOf). Neither when claude says nothing may be kept from your answer
  // (suppress_always_allow_rule), or that only you may answer the call
  // (requires_user_interaction).
  private static sessionOptionOf(ask: ToolPermissionAsk, tool: string): { label: string; updates?: PermissionUpdate[]; key?: string } | undefined {
    if (ask.suppress_always_allow_rule === true || ask.requires_user_interaction === true) return undefined;
    const offer = ClaudePermissions.offerOf(ask);
    if (offer?.session && !ClaudePermissions.askRuleHolds(ask)) return { label: offer.label, updates: offer.updates };
    const call = ClaudePermissions.callGrantOf(ask, tool);
    return call && { label: call.label, key: call.key };
  }

  // The permission mode that claude's changes (updates) switch Claude to, when the text
  // box's picker has it (see PICKER_MODES).
  private static sessionModeOf(updates: PermissionUpdate[]): PermissionMode | undefined {
    const mode = updates.findLast((each) => each.type === 'setMode')?.mode;
    return mode !== undefined && Object.hasOwn(ClaudePermissions.PICKER_MODES, mode) ? ClaudePermissions.PICKER_MODES[mode] : undefined;
  }

  // claude's control_response line answering its request with the ID id with response.
  private static answerLine(id: string, response: Record<string, unknown>) {
    return `${JSON.stringify({ type: 'control_response', response: { subtype: 'success', request_id: id, response } })}\n`;
  }

  // The changes claude offered with its request (ask) that your answer (decision) has it
  // apply: for the session, when that's how the session allows it (see sessionOptionOf),
  // or all it offered, for 'allow-always' (see offerOf).
  private static changesOf(ask: ToolPermissionAsk, decision: PermissionDecision) {
    if (decision === 'allow-session') return ClaudePermissions.sessionOptionOf(ask, ClaudePermissions.toolOf(ask))?.updates;
    if (decision === 'allow-always') return ClaudePermissions.offerOf(ask)?.updates;
    return undefined;
  }
}

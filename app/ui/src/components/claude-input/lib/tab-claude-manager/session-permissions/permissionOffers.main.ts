// Runs in the main process (see the top of main.ts): what you can allow beyond a call that
// claude asks about (see PermissionRequests in permissionRequests.main.ts): what claude
// offers to change with it, and how the call can be allowed for the rest of the session.
import path from 'node:path';
import { ToolKinds } from '../toolKinds.main.ts';
import type { PermissionDecision } from '../../../../../lib/bridge.ts';
import { AskText } from './askText.main.ts';
import type { PermissionUpdate } from '../../../../../lib/claude-client/interfaces/PermissionUpdate.main.ts';
import type { ToolPermissionAsk } from '../../../../../lib/claude-client/interfaces/ToolPermissionAsk.main.ts';

export class PermissionOffers {
  // Claude Code's permission modes, by the name claude gives each, as the permission mode
  // picker names them.
  private static readonly MODE_NAMES = new Map<string, string>([
    ['acceptEdits', 'Accept Edits'],
    ['auto', 'Auto'],
    ['bypassPermissions', 'Bypass Permissions'],
    ['default', 'Manual'],
    ['manual', 'Manual'],
    ['dontAsk', "Don't Ask"],
    ['plan', 'Plan'],
  ]);

  // What claude offers to allow with the request (updates, its permission_suggestions),
  // in words for the menu under Allow (label; see updateLabel), and whether all of it
  // lasts only for the session (session). undefined when it offers nothing, when it
  // mustn't offer that (suppress_always_allow_rule), or when it offers a change this app
  // can't put in words, as allowing it would apply all of them.
  static offerOf(ask: ToolPermissionAsk) {
    if (ask.suppress_always_allow_rule === true || !Array.isArray(ask.permission_suggestions)) return undefined;
    const updates = ask.permission_suggestions;
    const labels = updates.map(PermissionOffers.updateLabel);
    if (labels.length === 0 || labels.some((label) => label === undefined)) return undefined;
    return { updates, label: labels.join('; '), session: updates.every(PermissionOffers.forSession) };
  }

  // How you can allow the request for the rest of the session, if you can, in words
  // (label): with what claude offers, when all of it is for the session, such as every
  // edit or reads in a folder (updates; see offerOf), unless an ask rule holds the call,
  // as the rule would still ask; or else with the app's own grant of the call (key; see
  // callGrantOf). Neither when claude says nothing may be kept from your answer
  // (suppress_always_allow_rule), or that only you may answer the call
  // (requires_user_interaction).
  static sessionOptionOf(ask: ToolPermissionAsk): { label: string; updates?: PermissionUpdate[]; key?: string } | undefined {
    if (ask.suppress_always_allow_rule === true || ask.requires_user_interaction === true) return undefined;
    const offer = PermissionOffers.offerOf(ask);
    if (offer?.session && !PermissionOffers.askRuleHolds(ask)) return { label: offer.label, updates: offer.updates };
    const call = PermissionOffers.callGrantOf(ask);
    return call && { label: call.label, key: call.key };
  }

  // The changes claude offered with its request (ask) that your answer (decision) has it
  // apply: for the session, when that's how the session allows it (see sessionOptionOf),
  // or all it offered, for 'allow-always' (see offerOf).
  static changesOf(ask: ToolPermissionAsk, decision: PermissionDecision) {
    if (decision === 'allow-session') return PermissionOffers.sessionOptionOf(ask)?.updates;
    if (decision === 'allow-always') return PermissionOffers.offerOf(ask)?.updates;
    return undefined;
  }

  // The call that allowing the request for the session lets Claude make again without
  // asking you, by the key an instance keeps it under (see calls), with it in words: any
  // change to the same file, or the same command again. Other calls have none, as nothing
  // about them says what the same call would be.
  static callGrantOf(ask: ToolPermissionAsk) {
    const input = ask.input ?? {};
    const tool = AskText.toolOf(ask);
    const kind = ToolKinds.of(tool);
    if (kind === 'write') {
      const file = [input.file_path, input.notebook_path].find((value) => typeof value === 'string' && value !== '');
      if (typeof file !== 'string') return undefined;
      const name = AskText.plain(ask.description) ?? AskText.plain(file) ?? 'this file';
      return { key: `file\n${path.normalize(file)}`, label: `Allow edits to ${name} this session` };
    }
    if (kind === 'command' && typeof input.command === 'string' && input.command.trim() !== '') {
      return { key: `command\n${tool}\n${input.command}`, label: 'Allow this command this session' };
    }
    return undefined;
  }

  // Whether a change claude offers (update) lasts only for the session.
  static forSession(update: PermissionUpdate) {
    return PermissionOffers.scopeOf(update.destination)?.always === false;
  }

  // A rule claude offers, as its settings and its --allowedTools flag write it, such as
  // Bash(npm test:*); undefined for one without a tool.
  static ruleText(rule?: { toolName?: string; ruleContent?: string }) {
    if (!rule?.toolName) return undefined;
    return rule.ruleContent ? `${rule.toolName}(${rule.ruleContent})` : rule.toolName;
  }

  // A change claude offers with a request (update), in words, such as "Allow all edits
  // this session" or "Always allow Bash(npm test:*) in this project"; undefined for one
  // this app doesn't know, or one that doesn't allow more. Never a switch to Bypass
  // Permissions, which only the permission mode picker makes, as the Claude Code extension
  // for VS Code leaves it out: the chat's claude can switch to it (see ClaudeStart.args, in
  // lib/tab-claude-manager/claude-start/claudeStart.main.ts).
  private static updateLabel(update: PermissionUpdate) {
    const scope = PermissionOffers.scopeOf(update.destination);
    if (!scope) return undefined;
    const allow = scope.always ? 'Always allow' : 'Allow';
    if (update.type === 'setMode' && update.mode === 'bypassPermissions') return undefined;
    if (update.type === 'setMode') {
      if (update.mode === 'acceptEdits') return scope.always ? 'Always allow all edits' : 'Allow all edits this session';
      const mode = PermissionOffers.MODE_NAMES.get(update.mode ?? '');
      return mode ? `Switch to ${mode} ${scope.always ? 'from now on' : 'for this session'}` : undefined;
    }
    if (update.type === 'addRules' && update.behavior === 'allow' && Array.isArray(update.rules) && update.rules.length > 0) {
      const rules = update.rules.map(PermissionOffers.ruleText);
      if (rules.some((rule) => rule === undefined)) return undefined;
      return `${allow} ${rules.join(', ')} ${scope.where}`;
    }
    if (update.type === 'addDirectories' && Array.isArray(update.directories) && update.directories.length > 0) {
      return `${allow} access to ${update.directories.join(', ')} ${scope.where}`;
    }
    return undefined;
  }

  // Where a change to claude's permissions applies, by its destination: for the session,
  // or from now on in this project, in everyone's copy of it, or in every project. Unknown
  // for a place claude hasn't named before.
  private static scopeOf(destination?: string) {
    if (destination === 'session' || destination === 'cliArg') return { always: false, where: 'this session' };
    if (destination === 'localSettings') return { always: true, where: 'in this project' };
    if (destination === 'projectSettings') return { always: true, where: 'in this project, for everyone' };
    if (destination === 'userSettings') return { always: true, where: 'in every project' };
    return undefined;
  }

  // Whether an ask rule in the settings holds the call for you (decision_reason_type
  // 'rule', or matched_ask_rule when claude gives its own reason), which asks whatever
  // claude's permission mode or its allow rules would let through.
  private static askRuleHolds(ask: ToolPermissionAsk) {
    return ask.decision_reason_type === 'rule' || ask.matched_ask_rule != null;
  }
}

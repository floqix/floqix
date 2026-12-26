// Runs in the main process (see the top of main.ts): what you've allowed for the rest of a
// chat's session, as you answered claude's requests (see PermissionRequests in
// permissionRequests.main.ts).
//
// It's kept with the chat, because the claude the chat works with keeps it only while it
// runs, and the one the chat starts after it, as once it has been closed for having
// nothing to do, knows nothing of it; and because an ask rule asks whatever claude has
// been allowed. So the app answers a call you've allowed for the session itself
// (grantedAnswer), and starts each later claude with the rules and folders you've
// allowed it for the session (grantArgs, grantedFolders).
import fs from 'node:fs';
import path from 'node:path';
import type { PermissionDecision } from '../../../lib/bridge.ts';
import type { KeptGrants } from './interfaces/KeptGrants.main.ts';
import type { ToolPermissionAsk } from '../../../lib/claude-client/interfaces/ToolPermissionAsk.main.ts';
import { PermissionAnswers } from './permissionAnswers.main.ts';
import { PermissionOffers } from './permissionOffers.main.ts';

// An instance is what you've allowed for the rest of a chat's session, beyond answering
// each request (see grant): the calls Claude may make again without asking you (calls,
// by the keys callGrantOf gives them), which the app answers itself (see grantedAnswer);
// and the rules and folders that claude's offers allowed for the session (rules, written
// as --allowedTools takes them, and folders), which each claude the chat starts later is
// started with (see grantArgs and grantedFolders). A permission mode that an offer
// switched to is kept by the text box's picker instead (see sessionMode in
// PermissionRequest). A new one has allowed nothing.
export class SessionGrants {
  // What you've allowed for the rest of each tab's session, by the tab's ID: it holds for
  // the tab's chat until the tab is deleted or the app quits, beyond the claude the chat
  // works with now, which forgets what its session was allowed when it ends.
  private static readonly byTab = new Map<number, SessionGrants>();

  private readonly calls: Set<string>;
  private readonly rules: Set<string>;
  private readonly folders: Set<string>;

  // What you've allowed for a session: nothing yet, or what was kept of it (kept) for a
  // session the app takes up when it opens again.
  constructor(kept: KeptGrants = { calls: [], rules: [], folders: [] }) {
    this.calls = new Set(kept.calls);
    this.rules = new Set(kept.rules);
    this.folders = new Set(kept.folders);
  }

  // The grants of the session of the tab with the ID tabId, kept from the first.
  static of(tabId: number) {
    let grants = SessionGrants.byTab.get(tabId);
    if (!grants) {
      grants = new SessionGrants();
      SessionGrants.byTab.set(tabId, grants);
    }
    return grants;
  }

  // Has the session of the tab with the ID tabId, which the app takes up as it opens again,
  // allow what was kept of it (kept).
  static takeUp(tabId: number, kept: KeptGrants) {
    SessionGrants.byTab.set(tabId, new SessionGrants(kept));
  }

  // Forgets what you've allowed for the session of the tab with the ID tabId, as when the
  // tab is deleted.
  static forget(tabId: number) {
    SessionGrants.byTab.delete(tabId);
  }

  // What you've allowed for the session, to keep.
  kept(): KeptGrants {
    return { calls: [...this.calls], rules: [...this.rules], folders: [...this.folders] };
  }

  // Keeps what your answer (decision) to claude's request (ask) allows for the rest of the
  // chat's session (see above): for 'allow-session', the call itself, when the app grants
  // it (see callGrantOf), and the rules and folders that claude applies for the session
  // with the answer (see changesOf), which a later message's claude wouldn't otherwise
  // have.
  grant(ask: ToolPermissionAsk, decision: PermissionDecision) {
    if (decision === 'allow-session') {
      const key = PermissionOffers.sessionOptionOf(ask)?.key;
      if (key) this.calls.add(key);
    }
    for (const update of (PermissionOffers.changesOf(ask, decision) ?? []).filter(PermissionOffers.forSession)) {
      if (update.type === 'addRules' && update.behavior === 'allow') {
        for (const rule of update.rules ?? []) {
          const text = PermissionOffers.ruleText(rule);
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
    const call = PermissionOffers.callGrantOf(ask);
    if (!call || !this.calls.has(call.key)) return undefined;
    return PermissionAnswers.allow(id, ask);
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
}

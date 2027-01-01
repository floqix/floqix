// Runs in the main process (see the top of main.ts): the prompts the page sends (see
// AskRequest), each checked before it goes on the app's event bus, as the page can't be trusted.
import path from 'node:path';
import type { AskRequest } from '../../../../lib/bridge.ts';
import { HostClients } from '../../../../lib/host-clients/hostClients.main.ts';
import { SessionStore } from '../../../../services/session-store/sessionStore.main.ts';
import { ChatRuns } from '../chat-runs/chatRuns.main.ts';
import { ModelPicks } from '../modelPicks.main.ts';
import { PageInput } from '../pageInput.main.ts';

export class AskRequests {
  // Why the app can't start a run for request, or undefined when it can. What a page may
  // leave out can be missing: forkFrom from a session that isn't a fork waiting for its first
  // message, formerFolders from one that isn't a fork in a worktree of its own, hostId from one
  // on the local machine, and pick from a page that doesn't know of picking a model, which
  // leaves both to Claude Code's settings.
  static problemWith({ runId, tabId, forkFrom, pick, formerFolders, hostId, sentAt }: AskRequest) {
    if (!PageInput.isId(runId) || ChatRuns.get(runId)) return "The app couldn't tell which run this is.";
    if (!SessionStore.isTabId(tabId)) return "The app couldn't tell which session the message is in.";
    if (forkFrom != null && !PageInput.isForkPoint(forkFrom)) return "The app couldn't tell where the session was forked from.";
    const unknownPick = ModelPicks.problemWith(pick ?? ModelPicks.NONE);
    if (unknownPick) return unknownPick;
    if (!AskRequests.areFolders(formerFolders ?? [])) return "The app couldn't tell which folders the session was forked from.";
    if (hostId != null && !HostClients.of(hostId)) return "The app can't reach the container or host this session is on.";
    if (!Number.isFinite(sentAt)) return "The app couldn't tell when the message was sent.";
    return undefined;
  }

  // Whether value, from the page, is a list of folders by their absolute paths.
  private static areFolders(value: unknown) {
    return Array.isArray(value) && value.every((folder) => typeof folder === 'string' && path.isAbsolute(folder));
  }
}

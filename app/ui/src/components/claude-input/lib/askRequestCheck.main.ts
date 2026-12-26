// Runs in the main process (see the top of main.ts): checks a prompt the page sends (see
// AskRequest), as the page can't be trusted, before it starts a run.
import path from 'node:path';
import type { AskRequest } from '../../../lib/bridge.ts';
import { HostClients } from '../../../lib/host-clients/hostClients.main.ts';
import { SessionStore } from '../../../services/session-store/sessionStore.main.ts';
import { ChatRuns } from './chatRuns.main.ts';
import { ModelPicks } from './modelPicks.main.ts';
import { PageInput } from './pageInput.main.ts';

export class AskRequestCheck {
  // Why the app can't start a run for request, or undefined when it can. What a page may
  // leave out (see 'claude:ask' in ClaudeInput.main.ts) can be missing.
  static problemWith({ runId, tabId, forkFrom, pick, formerFolders, hostId }: AskRequest) {
    if (!PageInput.isId(runId) || ChatRuns.get(runId)) return "The app couldn't tell which run this is.";
    if (!SessionStore.isTabId(tabId)) return "The app couldn't tell which session the message is in.";
    if (forkFrom != null && !PageInput.isForkPoint(forkFrom)) return "The app couldn't tell where the session was forked from.";
    const unknownPick = ModelPicks.problemWith(pick ?? ModelPicks.NONE);
    if (unknownPick) return unknownPick;
    if (!AskRequestCheck.areFolders(formerFolders ?? [])) return "The app couldn't tell which folders the session was forked from.";
    if (hostId != null && !HostClients.of(hostId)) return "The app can't reach the container or host this session is on.";
    return undefined;
  }

  // Whether value, from the page, is a list of folders by their absolute paths.
  private static areFolders(value: unknown) {
    return Array.isArray(value) && value.every((folder) => typeof folder === 'string' && path.isAbsolute(folder));
  }
}

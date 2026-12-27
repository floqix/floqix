// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what Claude has reported it made in each tab's chat since the app started,
// its artifacts (see ReportArtifactTool in src/lib/app-mcp-server/), each with when it came.
//
// Each is kept here as well as told to the page, as a run's answers are (see runs in
// ClaudeInput.main.ts), so that a chat that starts over, as when the page reloads or a
// change to the chat's code is hot-reloaded under npm run dev, takes in any that came
// while there was no chat to take it (see 'claude:replay-runs' in ClaudeInput.main.ts). A
// chat takes in a report it already has in place of the one it has (see
// ChatArtifacts.withReport in chatArtifacts.ts), so each is kept until its tab is deleted,
// rather than only until the chat is saved with it.
import type { Artifact, ReportedArtifact } from '../../../../lib/bridge.ts';

export class ReportedArtifacts {
  // What Claude has reported in each tab's chat, the first report first, by the tab's ID.
  private static readonly reports = new Map<number, ReportedArtifact[]>();

  // Keeps an artifact that Claude has just reported in the chat of the tab with the ID
  // tabId, and gives it back with when it came, as the chat keeps it.
  static keep(tabId: number, artifact: Artifact): ReportedArtifact {
    const reported = { ...artifact, reportedAt: Date.now() };
    ReportedArtifacts.reports.set(tabId, [...ReportedArtifacts.of(tabId), reported]);
    return reported;
  }

  // What Claude has reported in the chat of the tab with the ID tabId since the app
  // started, the first report first.
  static of(tabId: number): ReportedArtifact[] {
    return ReportedArtifacts.reports.get(tabId) ?? [];
  }

  // Forgets what Claude reported in the chat of the tab with the ID tabId, as when the
  // tab is deleted.
  static forget(tabId: number) {
    ReportedArtifacts.reports.delete(tabId);
  }
}

// Runs in the main process (see the top of main.ts): every tab's claude, by the tab's ID, which
// the rest of the app goes through to reach one. A tab's chat works with one claude from one
// message to the next (see TabClaude, in tab-claude/, which does that work for one tab); this
// only keeps track of them: it starts one when a chat's message needs it (see ask), finds the one
// a tab works with (of), lets go of one as its tab is deleted (forget), takes up those the app left
// at work on hosts as it last quit (takeUpLeft), and answers what's asked of all of them at once,
// such as which tabs have work under way (busyTabs). A session that needs something of another,
// such as what Claude is doing there, asks this rather than that session's claude.
//
// It also answers what's asked of a tab's claude before it has one, such as the slash commands its
// text box offers (commandsOf) and the models it can pick from (modelOptions), and of a session on a
// task that has none yet (customizationsForTask).
import path from 'node:path';
import { app } from 'electron';
import type { ArtifactRunEvent, BusyRunEvent, SlashCommandsLookup } from '../../../../lib/bridge.ts';
import { AllSessions } from '../../../../lib/allSessions.main.ts';
import type { HostClient } from '../../../../lib/host-clients/host-client/hostClient.main.ts';
import { HostClients } from '../../../../lib/host-clients/hostClients.main.ts';
import { SessionStore } from '../../../../services/session-store/sessionStore.main.ts';
import { Customizations } from '../../../../lib/customizations/customizations.main.ts';
import type { ChatPage } from '../chat-page/chatPage.main.ts';
import { ChatRuns } from '../chat-runs/chatRuns.main.ts';
import type { ClaudeRun } from '../chat-runs/claude-run/claudeRun.main.ts';
import type { ClaudeOptions } from '../interfaces/ClaudeOptions.main.ts';
import type { HostClaudeRecord } from '../interfaces/HostClaudeRecord.main.ts';
import type { SentMessage } from '../sent-message/sentMessage.main.ts';
import { ClaudeStarter } from './claude-starter/claudeStarter.main.ts';
import type { ClaudeWorkplace } from './interfaces/ClaudeWorkplace.main.ts';
import { ClaudeCustomizations } from './claude-customizations/claudeCustomizations.main.ts';
import { HostClaudeRecords } from './hostClaudeRecords.main.ts';
import { ModelSettings } from './modelSettings.main.ts';
import { ReportedArtifacts } from './reportedArtifacts.main.ts';
import type { SessionAdditions } from './interfaces/SessionAdditions.main.ts';
import { SessionPermissions } from './session-permissions/sessionPermissions.main.ts';
import { SessionSkills } from './session-skills/sessionSkills.main.ts';
import { ClaudeSlashCommands } from './claudeSlashCommands.main.ts';
import { TabClaude } from './tab-claude/tabClaude.main.ts';

export class TabClaudeManager {
  // The claude each tab's chat works with, by the tab's ID, while it's there.
  private static readonly claudes = new Map<number, TabClaude>();

  // Whether the app is quitting, which leaves each claude as it is (see TabClaude.leave).
  private static quitting = false;

  // Ahead of the connections to the hosts, which end the claudes there that don't outlive
  // the app (see HostClients.quit).
  static {
    app.prependListener('before-quit', () => {
      if (TabClaudeManager.quitting) return;
      TabClaudeManager.quitting = true;
      for (const claude of TabClaudeManager.claudes.values()) claude.leave();
    });
  }

  // The records of the claudes at work on hosts, read the first time they're needed, once
  // the app's data folder is known (see records), and whether those that the app left
  // running when it last quit have been taken up.
  private static keptRecords?: HostClaudeRecords;
  private static tookUp = false;

  // The skills installed in each session, kept in the app's data folder too (see skills).
  private static keptSkills?: SessionSkills;

  // Has the claude that the chat of run works with answer the run's message (message): now,
  // while it works on nothing, or else once it has done with the runs before it.
  //
  // The chat's claude takes the message when it works in the session the chat goes on in
  // (sessionId, the session of the chat's last answer) and the chat's folder (cwd).
  // Otherwise another starts for it, and the one before it ends: for the chat's first
  // message, for a fork's first, which starts the fork's own session (forkFrom; see
  // ClaudeSession.args in claudeSession.main.ts), once the chat's claude has been closed or
  // has failed, and once what's on in its project has changed, unless it's at work (see
  // TabClaude.takes).
  static ask(run: ClaudeRun, message: SentMessage) {
    const { page } = run;
    let claude = TabClaudeManager.of(page.tabId);
    if (claude && !claude.takes(message, TabClaudeManager.customizationsOf(page.tabId))) {
      claude.end();
      claude = undefined;
    }
    claude ??= TabClaudeManager.start(page, message);
    claude.take(run, message);
  }

  // Finds out what you've changed of what you've added to Claude, for ask to go by, where the chat of
  // the tab with the ID tabId is in a project, and resolves once that's done (see
  // CustomizedProjects.refresh).
  static async refreshCustomizations(tabId: number) {
    const projectId = TabClaudeManager.projectOf(tabId);
    if (projectId !== undefined) await Customizations.projects.refresh(projectId);
  }

  // The claude the chat of the tab with the ID tabId works with, while it has one.
  static of(tabId: number) {
    return TabClaudeManager.claudes.get(tabId);
  }

  // Lets go of the chat of the tab with the ID tabId, as the tab, or a project with it, is
  // deleted: its claude ends, and its run if it's still working, rather than leave claude
  // editing files and running commands for no one (see TabClaude.end), and what you've allowed
  // for its session and what Claude reported it made in it are forgotten. Its skills folder goes
  // too, once its claude, which watches it, has ended, though not the skills linked into it.
  static forget(tabId: number) {
    const claude = TabClaudeManager.of(tabId);
    claude?.end();
    SessionPermissions.forget(tabId);
    ReportedArtifacts.forget(tabId);
    void (claude?.closed ?? Promise.resolve()).then(() => TabClaudeManager.skills().forget(tabId));
  }

  // Tells page, whose chat has started over, all it may not have of the chat's claude beyond the
  // chat's runs (see ChatRuns.replay), as run events in the order they'd have come: what its
  // claude runs in the background (see TabClaude.replayTo); each thing Claude has reported it
  // made in the chat since the app started (see ReportedArtifacts); and whether it has work
  // under way.
  static replay(page: ChatPage) {
    const claude = TabClaudeManager.of(page.tabId);
    claude?.replayTo(page);
    for (const artifact of ReportedArtifacts.of(page.tabId)) {
      const reported: ArtifactRunEvent = { type: 'artifact', artifact };
      page.tell(reported);
    }
    const busy: BusyRunEvent = { type: 'busy', busy: claude?.busy() ?? false };
    page.tell(busy);
  }

  // Has the chat of the tab with the ID tabId have the skills in folders, as the page saved
  // them with the chat, installed in its session (see SessionSkills): its claude, if one is
  // running, loads or drops the ones that changed at once, and is given their folders to read.
  static installSkills(tabId: number, folders: unknown) {
    if (TabClaudeManager.skills().of(tabId).sync(folders)) TabClaudeManager.of(tabId)?.reloadSkills();
  }

  // Takes up each claude that the app left at work on a host when it last quit (see the top
  // of tabClaude.main.ts), the first time the page asks what runs. pageOf gives the page of the
  // chat of the tab with an ID. One whose tab or host has gone is forgotten, and its host, if
  // there is one, is told to end it as the app connects there (see HostConnection.sweep).
  static takeUpLeft(pageOf: (tabId: number) => ChatPage) {
    if (TabClaudeManager.tookUp) return;
    TabClaudeManager.tookUp = true;
    const tabs = new Set(SessionStore.savedTabs()?.tabs.map((tab) => tab.id));
    for (const record of TabClaudeManager.records().all()) {
      const host = HostClients.of(record.hostId);
      if (host && tabs.has(record.tabId)) TabClaudeManager.takeUp(record, pageOf(record.tabId), host);
      else TabClaudeManager.records().forget(record.tabId);
    }
  }

  // The IDs of the tabs whose chat's claude has work under way (see TabClaude.busy).
  static busyTabs() {
    return [...TabClaudeManager.claudes].filter(([, claude]) => claude.busy()).map(([tabId]) => tabId);
  }

  // The process IDs of the chats' claudes on the local machine, which the host server there
  // runs, for the Performance page to measure (see PerformanceMonitor.main.ts). A mock claude
  // has none of its own, as it runs in the app's (see MockClaudeCli.pid).
  static localProcesses() {
    return [...TabClaudeManager.claudes.values()].flatMap((claude) => {
      const pid = claude.pid();
      return pid === undefined || pid === process.pid ? [] : [pid];
    });
  }

  // The slash commands the chat of the tab with the ID tabId has, for the text box's menu,
  // working at workplace: those its claude last said it has, or else those a claude started
  // only to say would have, until its own has said, or once what's on in its project has
  // changed, as the chat's next message then starts another (see ask). Left out when claude
  // couldn't say (see ClaudeSlashCommands).
  static async commandsOf(tabId: number, workplace: ClaudeWorkplace): Promise<SlashCommandsLookup> {
    const additions = TabClaudeManager.additionsOf(tabId);
    const claude = TabClaudeManager.of(tabId);
    const known = claude?.hasSame(additions.customizations) ? claude.commands() : undefined;
    const commands = known ?? (await ClaudeSlashCommands.list(`commands${tabId}`, additions, workplace));
    return commands ? { commands } : {};
  }

  // The model and effort level that Claude Code's settings give, and the models claude offers, for
  // the pickers of a chat that works at workplace, before its claude has started, which says them
  // itself once it has: with the model picked for the chat (model), those claude works with then.
  // No options when claude couldn't say (see ModelSettings).
  static modelOptions(workplace: ClaudeWorkplace, model?: string) {
    return ModelSettings.options(ClaudeStarter.startForModels(workplace, model));
  }

  // What Claude would have in a session that works on a task, for the task's page (see
  // TaskEditor), working at workplace, in the project with the ID projectId, when the task has
  // one, with no skills installed in the session, as a new one has none (see
  // TaskCustomizations). undefined when claude couldn't say.
  static customizationsForTask(workplace: ClaudeWorkplace, projectId?: number) {
    const customizations = projectId === undefined ? undefined : Customizations.projects.forClaudeIn(projectId);
    const claude = ClaudeStarter.startForLookup('task-skills', { skillsFolder: TabClaudeManager.skills().ofTask(), customizations }, workplace);
    return ClaudeCustomizations.read(claude, customizations);
  }

  // Starts a claude for the chat in page, started with options, which the chat then works with,
  // in place of any it worked with before.
  private static start(page: ChatPage, options: ClaudeOptions) {
    const claude = new TabClaude(page, options, TabClaudeManager.setupOf(page.tabId));
    TabClaudeManager.claudes.set(page.tabId, claude);
    return claude;
  }

  // Takes up the claude that record tells of, on host, for the chat in page.
  private static takeUp(record: HostClaudeRecord, page: ChatPage, host: HostClient) {
    const { tabId, cwd, pick, session, grants } = record;
    SessionPermissions.takeUp(tabId, grants);
    const options: ClaudeOptions = { cwd, host, permissionMode: 'manual', pick, sessionId: session };
    TabClaudeManager.claudes.set(tabId, new TabClaude(page, options, { ...TabClaudeManager.setupOf(tabId), left: record }));
  }

  // What a claude for the tab with the ID tabId needs of the others, and of where the app keeps
  // what's its (see TabClaudeSetup).
  private static setupOf(tabId: number) {
    return {
      ...TabClaudeManager.additionsOf(tabId),
      sessions: new AllSessions(SessionStore.savedTabs, TabClaudeManager.activityOf, HostClients.of, TabClaudeManager.conversationOf),
      records: TabClaudeManager.records,
      leftTab: TabClaudeManager.leftTab,
    };
  }

  // What the app adds to the session of the tab with the ID tabId, as it is now.
  private static additionsOf(tabId: number): SessionAdditions {
    return { skillsFolder: TabClaudeManager.skills().of(tabId), customizations: TabClaudeManager.customizationsOf(tabId) };
  }

  // What the session of the tab with the ID tabId has of what you've added to Claude, by the
  // switches of the project it's in, if any.
  private static customizationsOf(tabId: number) {
    const projectId = TabClaudeManager.projectOf(tabId);
    return projectId === undefined ? undefined : Customizations.projects.forClaudeIn(projectId);
  }

  // The ID of the project that the session of the tab with the ID tabId is in, if any.
  private static projectOf(tabId: number) {
    return SessionStore.savedTabs()?.tabs.find((tab) => tab.id === tabId)?.projectId;
  }

  // Stops claude being the one its tab's chat works with, if it still is (see TabClaude.end).
  private static readonly leftTab = (tabId: number, claude: TabClaude) => {
    if (TabClaudeManager.claudes.get(tabId) === claude) TabClaudeManager.claudes.delete(tabId);
  };

  private static readonly records = () => {
    TabClaudeManager.keptRecords ??= new HostClaudeRecords(app.getPath('userData'));
    return TabClaudeManager.keptRecords;
  };

  private static readonly skills = () => {
    TabClaudeManager.keptSkills ??= new SessionSkills(path.join(app.getPath('userData'), 'chat-skills'));
    return TabClaudeManager.keptSkills;
  };

  // What Claude is doing in the chat of the tab with the ID tabId (see ClaudeActivity):
  // whether it works on a message of yours or on a turn it started by itself, whether it only
  // has work in the background there, and whether it waits on you.
  private static readonly activityOf = (tabId: number) => {
    const working = ChatRuns.atWork(tabId);
    const hasBackgroundWork = !working && (TabClaudeManager.of(tabId)?.busy() ?? false);
    return { working, hasBackgroundWork, asking: ChatRuns.asking(tabId) };
  };

  // What has been said in the chat of the tab with the ID tabId, as it is now.
  private static readonly conversationOf = (tabId: number) => ChatRuns.conversationNow(tabId, SessionStore.savedChat(tabId)?.messages ?? []);
}

import type { AskRequest } from './AskRequest.ts';
import type { SendResult } from './SendResult.ts';
import type { SteerRequest } from './SteerRequest.ts';
import type { PermissionAnswer } from './PermissionAnswer.ts';
import type { StopAgentRequest } from './StopAgentRequest.ts';
import type { RollbackFiles } from './RollbackFiles.ts';
import type { RollbackRequest } from './RollbackRequest.ts';
import type { ClaudeSettings } from './ClaudeSettings.ts';
import type { SavedSessions } from './SavedSessions.ts';
import type { SavedTabs } from './SavedTabs.ts';
import type { Chat } from './Chat.ts';
import type { FolderCheck, HostCheckProblem, MadeWorktree, RollbackPreview, SavedPaste } from '../bridge.ts';
import type { SessionSkill } from './SessionSkill.ts';
import type { Skill } from './Skill.ts';
import type { SkillSearch } from './SkillSearch.ts';
import type { PerformanceReading } from './PerformanceReading.ts';
import type { ChannelTraffic } from './ChannelTraffic.ts';

// What the page can ask the main process, by channel: each request's arguments, and what
// the main process answers with, which the page gets as a promise.
export interface Requests {
  'claude:ask': (request: AskRequest) => SendResult;
  'claude:steer': (request: SteerRequest) => SendResult;
  'claude:stop': (runId: string) => SendResult;
  'claude:answer-permission': (answer: PermissionAnswer) => SendResult;
  'claude:stop-agent': (request: StopAgentRequest) => SendResult;
  'claude:preview-rollback': (request: RollbackFiles) => RollbackPreview;
  'claude:rollback': (request: RollbackRequest) => SendResult;
  'claude:follow': (tabId: number) => void;
  'claude:running-tabs': () => number[];
  'claude:settings': () => ClaudeSettings | undefined;
  'sessions:load': () => SavedSessions | undefined;
  'sessions:save-tabs': (tabs: SavedTabs) => void;
  'sessions:save-chat': (id: number, chat: Chat) => void;
  'sessions:delete-chat': (id: number) => void;
  'notifications:show': (tabId: number, title: string, body: string) => void;
  'projects:choose-folder': (start: string) => string | null;
  'projects:check-folder': (text: string) => FolderCheck;
  'hosts:check-step': (check: string, address: string, step: number) => HostCheckProblem | null;
  'hosts:stop-check': (check: string) => void;
  'skills:load': () => Skill[];
  'skills:save': (paths: string[]) => void;
  'skills:choose-folder': () => string | null;
  'skills:search': (folder: string) => SkillSearch;
  'skills:show-in-folder': (path: string) => void;
  'skills:for-session': (folder: string | undefined) => SessionSkill[];
  'forks:make-worktree': (folder: string | null) => MadeWorktree;
  'forks:remove-worktree': (folder: string) => void;
  'clipboard:write-text': (text: string) => void;
  'files:save-pasted': (type: string, bytes: Uint8Array) => SavedPaste;
  'files:open': (link: string, folder: string | null) => void;
  'window:minimize': () => void;
  'window:toggle-maximize': () => void;
  'window:close': () => void;
  'window:is-maximized': () => boolean;
  'performance:read': () => PerformanceReading;
  'performance:traffic': () => ChannelTraffic[];
}

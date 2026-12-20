import type { WebContents } from 'electron';
import type { Run } from './Run.main.ts';
import type { MessageContent } from '../../attachments.main.ts';
import type { PermissionMode, TaskOutput, ToolStep } from '../../../../lib/bridge.ts';

// The claude a chat works with (see launchClaude).
export interface TabClaude {
  // Whether it can take the chat's next message, in the session sessionId and the folder
  // cwd: it's still there, and works in that session and folder.
  takes(sessionId: string | null, cwd: string | undefined): boolean;
  // Has claude answer a message (content) in the run with the ID runId (run), in the
  // given permission mode, once it's done with what it works on now. sender is the page
  // that asked, which the run's events go to.
  ask(sender: WebContents, runId: string, run: Run, content: MessageContent, permissionMode: PermissionMode): void;
  // Asks claude to act on one of its subagents or commands (request, such as { subtype:
  // 'stop_task', task_id }), as a control request of its own, as the Claude Code
  // extension for VS Code asks it. What claude does comes as the task's own messages, so
  // its answer goes unread.
  control(request: Record<string, string>): void;
  // The end of what the command it runs in the background with the task ID taskId has
  // printed, which claude reads without asking the model, or why it couldn't.
  taskOutput(taskId: string): Promise<TaskOutput>;
  // Has claude, as it runs, load the skills installed in the chat's session again, from
  // their links, and gives it their folders (folders) to read, in place of those it had
  // (see SessionSkills in ../sessionSkills.main.ts).
  reloadSkills(folders: string[]): void;
  // The subagents and commands it runs in the background of answers it has given, each
  // as claude last said of it (see ClaudeSteps in claudeSteps.main.ts), for a chat that
  // starts over.
  inBackground(): ToolStep[];
  // Whether it has work under way for the chat: a turn, a command or subagent it runs in
  // the background, or the end of one that it has still to tell Claude of (see 'busy' in
  // RunEvent).
  busy(): boolean;
  // Ends it for good, as deleting its tab does: claude stops its turn and any command
  // it's running, drops the messages it hasn't started on, and exits as stdin closes.
  // What it was answering goes unanswered, as do the runs waiting for it.
  end(): void;
  // Resolves once claude has exited, or failed to start: Node closes it either way.
  closed: Promise<void>;
}

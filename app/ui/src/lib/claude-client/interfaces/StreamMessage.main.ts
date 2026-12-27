import type { ToolPermissionAsk } from './ToolPermissionAsk.main.ts';
import type { ToolUseResult } from './ToolUseResult.main.ts';
import type { RateLimitInfo } from './RateLimitInfo.main.ts';
import type { ControlResponse } from './ControlResponse.main.ts';
import type { TurnUsage } from './TurnUsage.main.ts';
import type { ModelUsages } from './ModelUsages.main.ts';
import type { ToolInput } from '../../interfaces/ToolInput.ts';
import type { TaskUsage } from './TaskUsage.main.ts';
import type { ToolResultBlock } from './ToolResultBlock.main.ts';
import type { LocalCommandRun } from './LocalCommandRun.main.ts';

// A block of a message's content: what Claude wrote, a summary of its thinking or a tool
// call, in one of Claude's messages, and a tool's result, in one claude sends back to it.
export type ContentBlock =
  | { type: 'text'; text?: string }
  | { type: 'thinking'; thinking?: string }
  | { type: 'tool_use'; id: string; name: string; input?: ToolInput }
  | ToolResultBlock
  | { type: 'image' };

// What claude prints as it works with --output-format stream-json, one message to a line,
// with the fields the app reads. Which of them a message has depends on its type and
// subtype:
// - 'system': 'init' as it starts a turn, with the model and the permission mode;
//   'status' as its permission mode changes (permissionMode); 'background_tasks_changed'
//   with the commands and subagents it runs in the background (tasks), each time they
//   change; 'session_title_changed' with the session's title; 'commands_changed' with
//   every slash command it has now (commands), as when it finds a skill; 'api_retry' as a
//   request to the API has failed, which claude is to send again, with the HTTP status the
//   API answered with (error_status), null when nothing came from it, the kind of error it
//   was (error), such as authentication_failed, and which retry of it this is (attempt),
//   from 1. Then what claude says of a task, a subagent or a command in the background
//   (task_id, with its run, run_id), as it works: 'task_started' as it starts, with the ID
//   of the call that started it (tool_use_id), its type (subagent_type) and whether it runs
//   in the background;
//   'task_progress' with the tokens and tool calls it has used so far (usage) and what
//   it's doing (description); 'task_updated' with a change to it (patch), such as its
//   end; and 'task_notification' as it ends, with how it ended (status), its usage,
//   whether a subagent started it (owned_by_subagent) and a line that says how it went
//   (summary), which for a command gives its exit code. Each says what kind of task it is
//   (task_type): 'local_bash' for a command, 'local_agent' for a subagent.
// - 'assistant': one of Claude's messages, with the model that wrote it, or one that claude
//   writes in Claude's place once a request to the API has failed for good, with the kind of
//   error it was (error), such as authentication_failed; 'user': one sent to Claude, such as a
//   tool's result, with its details (tool_use_result), or the echo of a message written to
//   claude (isReplay, with the message's uuid), or of one claude wrote itself to tell Claude
//   that a task in the background ended (isReplay, with origin, which names the task's run).
//   A subagent's have parent_tool_use_id. What one of claude's own commands, such as
//   /effort max, printed is an assistant message too, which names the command
//   (local_command_run; see LocalCommandRun).
// - 'rate_limit_event': how close the account is to its usage limit.
// - 'control_response': the answer to a control request of the app's (see
//   ControlResponse).
// - 'control_request': a request claude makes of the app (request), by its ID
//   (request_id), such as one to use a tool, which waits on you (see
//   permissionRequests.main.ts); 'control_cancel_request': claude no longer needs the
//   answer to the request with that ID.
// - 'result': the end of an answer: its text (result), whether it's an error, what went
//   wrong when claude couldn't start the turn (errors), such as a session to resume that
//   isn't there, the session's ID, and the tokens it used; and for a turn claude started
//   by itself to tell Claude that a task in the background ended, which (origin).
export interface StreamMessage {
  type?: string;
  subtype?: string;
  request_id?: string;
  request?: ToolPermissionAsk | { subtype?: string };
  uuid?: string;
  isReplay?: boolean;
  origin?: { kind?: string; runId?: string };
  parent_tool_use_id?: string | null;
  tool_use_id?: string;
  task_id?: string;
  run_id?: string;
  owned_by_subagent?: boolean;
  subagent_type?: string;
  description?: string;
  summary?: string;
  task_type?: string;
  status?: string;
  patch?: { status?: string; end_time?: number; is_backgrounded?: boolean };
  is_backgrounded?: boolean;
  model?: string;
  permissionMode?: string;
  tasks?: unknown[];
  title?: string;
  commands?: unknown;
  message?: { content?: string | ContentBlock[]; model?: string };
  local_command_run?: LocalCommandRun;
  error?: string;
  error_status?: number | null;
  attempt?: number;
  tool_use_result?: ToolUseResult;
  rate_limit_info?: RateLimitInfo;
  response?: ControlResponse;
  result?: string;
  is_error?: boolean;
  errors?: unknown[];
  session_id?: string;
  usage?: TurnUsage & TaskUsage;
  modelUsage?: ModelUsages;
}

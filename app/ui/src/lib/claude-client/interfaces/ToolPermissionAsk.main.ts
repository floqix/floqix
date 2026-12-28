import type { ToolInput } from '../../interfaces/ToolInput.ts';
import type { ClaudeControlRequest } from './ClaudeControlRequest.main.ts';
import type { PermissionUpdate } from './PermissionUpdate.main.ts';

// claude's request to use a tool (a control_request of subtype can_use_tool), with the
// fields permissionRequests.main.ts reads: the tool's name and Claude Code's name for it
// (display_name), what Claude called it with (input), Claude Code's own sentence for the
// question, when it sends one (title), a short description of the call, such as a
// file's path from the folder Claude works in (description), why it asks
// (decision_reason, or for a rule, decision_reason_type 'rule', with where the rule is
// in decision_reason_rule_source, or, when claude gives a reason of its own, the rule as
// matched_ask_rule), what it offers to allow from now on (permission_suggestions),
// whether it mustn't offer that, nor keep anything from your answer
// (suppress_always_allow_rule), whether only you may answer the call, each time, and
// nothing kept from an earlier answer (requires_user_interaction), and the ID of the
// call it asks about (tool_use_id), which its step has too (see claudeSteps.main.ts).
export interface ToolPermissionAsk extends ClaudeControlRequest {
  subtype: 'can_use_tool';
  tool_name?: string;
  tool_use_id?: string;
  display_name?: string;
  title?: string;
  description?: string;
  input?: ToolInput;
  decision_reason?: string;
  decision_reason_type?: string;
  decision_reason_rule_source?: string;
  matched_ask_rule?: unknown;
  permission_suggestions?: PermissionUpdate[];
  suppress_always_allow_rule?: boolean;
  requires_user_interaction?: boolean;
}

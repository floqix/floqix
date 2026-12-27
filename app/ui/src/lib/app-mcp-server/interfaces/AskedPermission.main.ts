import type { ToolPermission } from './ToolPermission.main.ts';

// What the chat asks you when Claude calls one of the app's own tools that needs your
// permission each time (see asks in AppMcpTool): the permission it asks for (permission),
// left out when there's nothing to ask, as when what Claude wrote is wrong, for the tool's
// call to say so.
export interface AskedPermission {
  permission?: ToolPermission;
}

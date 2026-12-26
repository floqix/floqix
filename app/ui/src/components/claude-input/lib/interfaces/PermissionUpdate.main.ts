// A change to claude's permissions that it offers with a request (one of its
// permission_suggestions), which allowing the request for the session or from now on
// applies (see offerOf): rules to add for a tool (rules, with behavior 'allow'), a
// permission mode to switch to (mode), or folders to let Claude work in (directories),
// kept for the session or saved in a settings file (destination).
export interface PermissionUpdate {
  type?: string;
  rules?: { toolName?: string; ruleContent?: string }[];
  behavior?: string;
  mode?: string;
  directories?: string[];
  destination?: string;
}

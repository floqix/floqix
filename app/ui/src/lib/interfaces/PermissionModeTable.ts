// A value for each permission mode a chat can pick (see PermissionMode), such as whether it
// is one, for telling a mode from any other text.
export interface PermissionModeTable<Value> {
  auto: Value;
  manual: Value;
  acceptEdits: Value;
  dontAsk: Value;
  bypassPermissions: Value;
}

// Which of Claude Code's settings install a plugin, as the Skills page reads a Plugin's
// scope (see Plugin): your own, for every folder (UserPluginScope); your home folder's
// own, shared with its repository (ProjectPluginScope), or yours for that folder alone
// (LocalPluginScope); or your organization's managed settings (ManagedPluginScope).
// PluginScopes turns a scope's text into its value.
export abstract class PluginScope {
  // The scope as a Plugin's scope has it, and as claude plugin's --scope takes it, such
  // as user.
  abstract readonly text: string;

  // Where Claude has a plugin these settings install, as its details say it.
  abstract readonly whereClaudeHasIt: string;
}

// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: finds out what Claude would have in a session that works on a task, for the
// task's page (see TaskEditor), from a claude started only to say (see LookupClaude), in
// the folder of the task's project.
import type { TaskCustomizations } from '../../../../../lib/bridge.ts';
import type { LookupClaude } from '../lookupClaude.main.ts';
import { CustomizationReplies } from './customizationReplies.main.ts';

export class CustomizationsLookup {
  // What Claude would have (see TaskCustomizations), as claude says, or undefined when it
  // couldn't say, as when it isn't installed or its host can't be reached in time. It lets
  // claude end.
  static async read(claude: LookupClaude): Promise<TaskCustomizations | undefined> {
    // Asked together, as claude answers them all at once, once it has started. It names its
    // MCP servers without waiting for them to connect.
    const [start, settings, status] = await Promise.all([
      claude.ask({ subtype: 'initialize' }),
      claude.ask({ subtype: 'get_settings' }),
      claude.ask({ subtype: 'mcp_status' }),
    ]);
    // Which plugins loaded, as one that the project enables may not be installed. claude
    // says only once it has loaded them again, a third of a second more, so it's asked only
    // for a project that enables one.
    const loaded = CustomizationReplies.enabledPlugins(settings).length > 0 ? await claude.ask({ subtype: 'reload_plugins' }) : undefined;
    claude.end();
    return start && CustomizationReplies.customizations(start, settings, status, loaded);
  }
}

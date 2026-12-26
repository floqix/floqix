import type { SlashCommand } from '../../../../lib/bridge.ts';

// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the slash commands claude says it has, in its answer to the initialize request
// (see SlashCommandLookup) or as they change (see TabClaude), as the text box's menu lists
// them (see SlashCommand).
export class SlashCommandReplies {
  // Claude Code's own commands that do nothing in a window, as they draw in a terminal or
  // change what only a terminal shows, such as /color, or that the app does its own way,
  // such as /clear, which a new session does.
  private static readonly TERMINAL_ONLY = new Set(['agents', 'clear', 'color', 'doctor', 'fast', 'focus', 'heapdump', 'reload-plugins']);

  // What claude puts after the name of an MCP server's prompt, for its own menu to show.
  private static readonly MCP_SUFFIX = ' (MCP)';

  // A name you can type after the slash: letters, digits and _ . : -, not starting with _,
  // which claude's internal commands do.
  private static readonly TYPABLE = /^[A-Za-z0-9][\w.:-]*$/;

  // The commands in claude's list (commands), in claude's order, each once, leaving out
  // the commands of Claude Code's own that do nothing in a window, and any entry claude
  // doesn't describe as a command. claude doesn't say where a command comes from, so what
  // it is comes from what it says: one that comes with Claude Code is builtin, an MCP
  // server's prompt ends in " (MCP)", and a plugin's skill is named plugin:skill.
  static commandsOf(commands: unknown): SlashCommand[] {
    if (!Array.isArray(commands)) return [];
    const listed = new Map<string, SlashCommand>();
    for (const given of commands) {
      const command = SlashCommandReplies.commandOf(given);
      if (command && !listed.has(command.name)) listed.set(command.name, command);
    }
    return [...listed.values()];
  }

  // One entry of claude's list (given) as a command, or undefined when it isn't one the
  // menu lists. Nothing promises the entry's shape, so each field is read with care.
  private static commandOf(given: unknown): SlashCommand | undefined {
    if (typeof given !== 'object' || given === null) return undefined;
    const { name, description, argumentHint, aliases, builtin } = given as Record<string, unknown>;
    if (typeof name !== 'string') return undefined;
    const mcp = name.endsWith(SlashCommandReplies.MCP_SUFFIX);
    const typed = mcp ? name.slice(0, -SlashCommandReplies.MCP_SUFFIX.length) : name;
    if (!SlashCommandReplies.TYPABLE.test(typed) || SlashCommandReplies.TERMINAL_ONLY.has(typed)) return undefined;
    let kind: SlashCommand['kind'] = 'skill';
    if (mcp) kind = 'mcp';
    else if (builtin === true) kind = 'builtin';
    else if (typed.includes(':')) kind = 'plugin';
    return {
      name: typed,
      description: typeof description === 'string' ? description : '',
      argumentHint: typeof argumentHint === 'string' ? argumentHint.trim() : '',
      aliases: Array.isArray(aliases) ? aliases.filter((alias): alias is string => typeof alias === 'string') : [],
      kind,
    };
  }
}

import { AppPlugin } from '../../../../lib/appPlugin.main.ts';
import type { SlashCommand } from '../../../../lib/bridge.ts';
import type { JsonObject } from '../../../../lib/interfaces/JsonObject.ts';

// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the slash commands claude says it has, in its answer to the initialize request
// (see ClaudeSlashCommands) or as they change (see TabClaude), as the text box's menu lists
// them (see menuCommandsOf), and as a task's page lists its skills (see skillsOf).
export class SlashCommandReplies {
  // Claude Code's own commands that do nothing in a window, as they draw in a terminal or
  // change what only a terminal shows, such as /color, or that the app does its own way,
  // such as /clear, which a new session does.
  private static readonly TERMINAL_ONLY = new Set(['agents', 'clear', 'color', 'doctor', 'fast', 'focus', 'heapdump', 'reload-plugins']);

  // What claude puts after the name of an MCP server's prompt, for its own menu to show.
  private static readonly MCP_SUFFIX = ' (MCP)';

  // Where claude says one of its own commands comes from when it runs a workflow, such as
  // /deep-research, which it counts among its skills.
  private static readonly WORKFLOW = 'workflow';

  // Claude Code's own commands that aren't skills, but that Claude can run as it does one
  // (see "Restrict Claude's skill access" in Claude Code's docs on skills).
  private static readonly RUN_AS_SKILLS = new Set(['init', 'security-review']);

  // A name you can type after the slash: letters, digits and _ . : -, not starting with _,
  // which claude's internal commands do.
  private static readonly TYPABLE = /^[A-Za-z0-9][\w.:-]*$/;

  // The commands in claude's list (commands), in claude's order, each once, leaving out
  // the commands of Claude Code's own that do nothing in a window, and any entry claude
  // doesn't describe as a command. claude doesn't name what each is, so that comes from
  // what it says: one that comes with Claude Code is builtin, an MCP server's prompt ends
  // in " (MCP)", and a plugin's skill is named plugin:skill.
  static commandsOf(commands: unknown): SlashCommand[] {
    if (!Array.isArray(commands)) return [];
    const listed = new Map<string, SlashCommand>();
    for (const given of commands) {
      const command = SlashCommandReplies.commandOf(given);
      if (command && !listed.has(command.name)) listed.set(command.name, command);
    }
    return [...listed.values()];
  }

  // The commands in claude's list (commands), as commandsOf gives them, for the text box's
  // menu, which lists the skills that come with the app by their short names, /task rather
  // than /floqix:task. A task's page keeps their full names, as a /task or /tasks in a
  // task's description is often a route, which the page would take for the skill, or for a
  // typo of it (see SkillReferences).
  static menuCommandsOf(commands: unknown): SlashCommand[] {
    return SlashCommandReplies.commandsOf(commands).map(SlashCommandReplies.withShortName);
  }

  // The commands in claude's list (commands), as commandsOf gives them, that Claude can run
  // when a message only names them in its text, for a task's page (see CustomizationReplies):
  // your skills, a project's, plugins' and those that come with Claude Code, such as
  // /code-review, but not its other commands, such as /compact, or MCP servers' prompts.
  static skillsOf(commands: unknown): SlashCommand[] {
    return Array.isArray(commands) ? SlashCommandReplies.commandsOf(commands.filter(SlashCommandReplies.isSkill)) : [];
  }

  // Whether an entry of claude's list (given) is one that skillsOf gives. claude doesn't say
  // which of its own commands are skills, but it gives those a description for menus
  // (menuDescription), as their other one tells Claude when to use them. Claude Code 2.1.352
  // does, but 2.1.325 doesn't, so of that one's own commands, only RUN_AS_SKILLS count.
  private static isSkill(given: unknown) {
    if (typeof given !== 'object' || given === null) return false;
    // An object from claude's JSON, each of whose fields is checked as it's used.
    const { name, builtin, menuDescription, source } = given as JsonObject;
    if (typeof name !== 'string' || name.endsWith(SlashCommandReplies.MCP_SUFFIX)) return false;
    return builtin !== true || typeof menuDescription === 'string' || source === SlashCommandReplies.WORKFLOW || SlashCommandReplies.RUN_AS_SKILLS.has(name);
  }

  // command by its short name, with its full name as an alias, when it's a skill that comes
  // with the app, in the app's own plugin. claude gives the short name as an alias of the full
  // one, unless another command has it, such as a skill of yours: the full name then stays.
  private static withShortName(command: SlashCommand): SlashCommand {
    const short = command.aliases.find((alias) => `${AppPlugin.NAME}:${alias}` === command.name);
    if (short === undefined) return command;
    return { ...command, name: short, aliases: [command.name, ...command.aliases.filter((alias) => alias !== short)] };
  }

  // One entry of claude's list (given) as a command, or undefined when it isn't one the
  // menu lists, with the description claude has for menus, when it has one. Nothing promises
  // the entry's shape, so each field is read with care.
  private static commandOf(given: unknown) {
    if (typeof given !== 'object' || given === null) return undefined;
    const { name, description, menuDescription, argumentHint, aliases, builtin } = given as JsonObject;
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
      description: [menuDescription, description].find((text): text is string => typeof text === 'string') ?? '',
      argumentHint: typeof argumentHint === 'string' ? argumentHint.trim() : '',
      aliases: Array.isArray(aliases) ? aliases.filter((alias): alias is string => typeof alias === 'string') : [],
      kind,
    };
  }
}

import type { Skill } from '@/lib/bridge';
import type { DemoMcpServer } from './DemoMcpServer';

// What the demos say of a skill or an MCP server, in words: on a server's row, what its
// status is; in its details, what that means, where Claude has it and how it runs; and
// on the line that folds away what comes with Floqix, how many there are.
export class DemoWords {
  // How many tools a server gives Claude, such as "8 tools".
  static toolCount(count: number) {
    return count === 1 ? '1 tool' : `${count} tools`;
  }

  // What a server's row says at its right: how many tools it gives Claude once it's
  // connected, or what stops it.
  static serverStatus(server: DemoMcpServer) {
    if (server.status === 'needs-sign-in') return 'Needs sign-in';
    if (server.status === 'failed') return "Can't connect";
    return DemoWords.toolCount(server.tools.length);
  }

  // What a server's status means, as its details say it.
  static serverState(server: DemoMcpServer) {
    if (server.status === 'needs-sign-in') return 'Claude Code reaches it, but Claude can use its tools only once you sign in.';
    if (server.status === 'failed') return `Claude Code couldn't connect to it. ${server.problem ?? ''}`.trim();
    return `Connected, with ${DemoWords.toolCount(server.tools.length)}.`;
  }

  // Where Claude has a server, by where it comes from.
  static whereClaudeUsesServer(server: DemoMcpServer) {
    if (server.scope === 'system') return 'Claude has it in every session, as it comes with Floqix.';
    if (server.scope === 'personal') return "Claude has it in every session, as it's in your personal Claude Code settings.";
    if (server.scope === 'project') return `Claude has it in sessions in ${server.place}, from that project's .mcp.json.`;
    return "Claude has it in every session while Claude Code is signed in to your claude.ai account, where it's a connector.";
  }

  // How a server runs, by how Claude Code reaches it.
  static howServerRuns(server: DemoMcpServer) {
    if (server.transport === 'stdio') return 'Claude Code starts it on this computer, with:';
    if (server.transport === 'http') return 'Claude Code reaches it on the web, at:';
    if (server.transport === 'account') return 'claude.ai runs it, and Claude Code reaches it through your account.';
    return 'Floqix answers it itself: claude hands it each call, with no program or port of its own.';
  }

  // Whether a server's details show what it runs, its command or its address, under how
  // it runs.
  static showsWhatRuns(server: DemoMcpServer) {
    return server.transport === 'stdio' || server.transport === 'http';
  }

  // Where Claude has a skill, by where its folder is, as the Skills page says it (see
  // SkillDetails).
  static whereClaudeUsesSkill(skill: Skill) {
    if (skill.scope === 'system') return 'Claude loads it in every session, as it comes with Floqix.';
    if (skill.scope === 'personal') return "Claude loads it in every session, as it's in your personal skills.";
    if (skill.scope === 'project') return `Claude loads it in sessions in ${skill.place}, from that project's .claude/skills.`;
    return 'Claude loads it in each session you install it in, from the + menu under the text box.';
  }

  // The line that folds away the system skills, such as "1 system skill".
  static systemSkills(count: number) {
    return count === 1 ? '1 system skill' : `${count} system skills`;
  }

  // The line that folds away the system MCP servers, such as "1 system MCP server".
  static systemServers(count: number) {
    return count === 1 ? '1 system MCP server' : `${count} system MCP servers`;
  }

  // The line that folds away both, in a list of both kinds, such as "1 system skill,
  // 1 system MCP server", leaving out a kind there's none of.
  static systemBoth(skills: number, servers: number) {
    return [skills > 0 ? DemoWords.systemSkills(skills) : '', servers > 0 ? DemoWords.systemServers(servers) : ''].filter(Boolean).join(', ');
  }
}
